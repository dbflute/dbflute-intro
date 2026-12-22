import { api } from '../src/static/app/api/api'
import AlterCheck from '../src/static/app/pages/client/alter-check/alter-check.riot'
import { mockApiResolved } from './helpers/api-mock'
import { clientPropbase, failureLog, successLog } from './helpers/fixtures'
import { MountedComponent, mountComponent } from './helpers/mount'

const TEST_PROJECT = 'maihamadb'

function setupAlterCheck(latestLog: LogLatestResult | null, ngMarkFile?: PlaysqlMigrationAlterResult_NgMarkFilePart): void {
  mockApiResolved({
    findAlterInfra: {
      editingFiles: [{ fileName: 'alter-schema.sql', content: 'alter table member add foo int;' }],
      ngMarkFile,
    } as PlaysqlMigrationAlterResult,
    findClientPropbase: clientPropbase(),
  })
  jest.spyOn(api, 'findLatestTaskLog').mockImplementation(async (projectName, task) => {
    expect(projectName).toBe(TEST_PROJECT)
    expect(task).toBe('alterCheck')
    return latestLog
  })
}

async function mountAlterCheck(): Promise<MountedComponent> {
  const mounted = mountComponent(AlterCheck, { projectName: TEST_PROJECT })
  await mounted.firstUpdate
  return mounted
}

describe('AlterCheckの実行結果表示', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('実行履歴がない場合は結果を表示しない', async () => {
    setupAlterCheck(null)
    const { container } = await mountAlterCheck()

    expect(container.querySelector('latest-result')).toBeNull()
  })

  it('最新のAlterCheckが成功している場合は過去の成功ログを表示しない', async () => {
    setupAlterCheck(successLog())
    const { container } = await mountAlterCheck()

    expect(container.querySelector('latest-result')).toBeNull()
  })

  it('NgMarkがない失敗の場合は通常の失敗結果を表示する', async () => {
    setupAlterCheck(failureLog())
    const { container } = await mountAlterCheck()

    expect(container.querySelector('.ui.negative.message')).toHaveTextContent('Result: Failure')
  })

  test.each([
    ['previous-NG', 'Found problems on Previous DDL.', 'Retry save previous.'],
    ['alter-NG', 'Found problems on Alter DDL.', 'first error'],
    ['next-NG', 'Found problems on Next DDL.', 'Fix your DDL and data grammatically.'],
  ])('%sの場合は問題箇所に応じた案内を表示する', async (ngMark, title, message) => {
    setupAlterCheck(failureLog(), { ngMark, content: 'first error\nsecond error' })
    const { container } = await mountAlterCheck()

    const result = container.querySelector('.ui.negative.message')
    expect(result).toHaveTextContent(title)
    expect(result).toHaveTextContent(message)
  })
})
