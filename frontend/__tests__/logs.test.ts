import * as riot from 'riot'
import { api } from '../src/static/app/api/api'
import Logs from '../src/static/app/pages/client/logs/logs.riot'
import { mountComponent, unmountAll } from './helpers/mount'

const LOG_LIST = [
  { fileName: 'intro_doc_success.log', content: 'BUILD SUCCESSFUL' },
  { fileName: 'intro_doc_failure.log', content: 'BUILD FAILED' },
]

describe('Logs', () => {
  afterEach(() => {
    unmountAll()
    jest.restoreAllMocks()
  })

  it('選択したログの中身を表示すること', async () => {
    jest.spyOn(api, 'findLogFileList').mockResolvedValue(LOG_LIST)
    const { container, firstUpdate } = mountComponent(Logs as unknown as riot.RiotComponentWrapper, { projectName: 'maihamadb' })
    await firstUpdate
    expect(container.querySelector('pre')?.textContent).toBe('')

    container.querySelector<HTMLElement>('su-dropdown')?.click()
    const items = Array.from(container.querySelectorAll<HTMLElement>('su-dropdown .item'))
    items.find((item) => item.textContent?.trim() === 'intro_doc_failure.log')?.click()

    expect(container.querySelector('pre')?.textContent).toBe('BUILD FAILED')
  })

  it('ログ一覧の取得中に画面を離れても、例外にならないこと', async () => {
    let resolveLogList: (logList: typeof LOG_LIST) => void = () => undefined
    jest.spyOn(api, 'findLogFileList').mockReturnValue(new Promise((resolve) => (resolveLogList = resolve)))
    const mounted = jest.spyOn(Logs.exports as { onMounted: () => Promise<void> }, 'onMounted')
    const { container, unmount } = mountComponent(Logs as unknown as riot.RiotComponentWrapper, { projectName: 'maihamadb' })

    unmount()
    container.querySelectorAll('*').forEach((el) => el.remove())
    resolveLogList(LOG_LIST)

    await expect(mounted.mock.results[0].value).resolves.toBeUndefined()
  })
})
