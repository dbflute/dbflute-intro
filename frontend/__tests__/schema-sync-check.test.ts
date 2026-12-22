import { api } from '../src/static/app/api/api'
import SchemaSyncCheckRiot from '../src/static/app/pages/client/schema-sync-check/schema-sync-check.riot'
import SchemaSyncCheck from '../src/static/app/pages/client/schema-sync-check/schema-sync-check'
import { mockApiResolved } from './helpers/api-mock'
import { clientPropbase, failureLog, successLog } from './helpers/fixtures'
import { mountComponent } from './helpers/mount'

describe('SchemaSyncCheckの最新実行結果', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  test.each([
    ['実行履歴がない場合', null, undefined],
    ['最新のタスクが成功している場合', successLog(), { success: true, content: 'success log' }],
    ['最新のタスクが失敗している場合', failureLog(), { success: false, content: 'failure log' }],
  ])('%sは取得して画面 state に反映すること', async (_name, latestLog, latestResult) => {
    mockApiResolved({ findSchemaSyncDfprop: {}, findClientPropbase: clientPropbase(), findLatestTaskLog: latestLog })
    const update = jest.fn()
    const context = {
      props: { projectName: 'maihamadb' },
      fetchLatestResult: (SchemaSyncCheck as any).fetchLatestResult,
      update,
    }

    await (SchemaSyncCheck as any).updateContents.call(context)

    expect(api.findLatestTaskLog).toHaveBeenCalledWith('maihamadb', 'schemaSyncCheck')
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        latestResult,
      })
    )
  })

  it('実行履歴がない state では Latest Result を描画しない', () => {
    mockApiResolved({ findSchemaSyncDfprop: {}, findClientPropbase: clientPropbase(), findLatestTaskLog: null })
    const { component, container } = mountComponent(SchemaSyncCheckRiot, { projectName: 'maihamadb' })

    component.update({ latestResult: undefined } as any)

    expect(container.querySelector('latest-result')).toBeNull()
  })
})
