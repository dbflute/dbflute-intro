import * as riot from 'riot'
import Client from '../src/static/app/pages/client/client.riot'
import { appRoutes } from '../src/static/app/app-router'
import { mountComponent, unmountAll } from './helpers/mount'

const mockEvents: string[] = []

jest.mock('../src/static/app/pages/client/client-router.riot', () => ({
  __esModule: true,
  default: {
    name: 'client-router',
    exports: {
      onMounted(props: { projectName: string }): void {
        mockEvents.push(`mounted ${props.projectName}`)
      },
      onUnmounted(props: { projectName: string }): void {
        mockEvents.push(`unmounted ${props.projectName}`)
      },
    },
  },
}))

jest.mock('../src/static/app/pages/client/client-router', () => ({
  ...jest.requireActual('../src/static/app/pages/client/client-router'),
  getCurrentClientRoute: (): object => ({ path: '', params: { projectName: 'maihamadb' } }),
}))

describe('Client のクライアント切り替え', () => {
  let changeRoute: (projectName: string) => void

  beforeEach(() => {
    jest.spyOn(appRoutes.client, 'subscribe').mockImplementation((callback) => {
      changeRoute = (projectName): void => callback({ params: { projectName } } as unknown as Parameters<typeof callback>[0])
    })
    mountComponent(Client as unknown as riot.RiotComponentWrapper)
    mockEvents.length = 0
  })

  afterEach(() => {
    unmountAll()
    jest.restoreAllMocks()
  })

  it('別のクライアントに変わったら、配下の画面を作り直すこと', () => {
    changeRoute('trohamadb')

    expect(mockEvents).toHaveLength(2)
    expect(mockEvents).toContain('mounted trohamadb')
    expect(mockEvents.filter((event) => event.startsWith('unmounted'))).toHaveLength(1)
  })

  it('同じクライアントのままなら、配下の画面を作り直さないこと', () => {
    changeRoute('maihamadb')

    expect(mockEvents).toEqual([])
  })
})
