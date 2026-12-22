import { api } from '../src/static/app/api/api'
import AlterCheck from '../src/static/app/pages/client/alter-check/alter-check.riot'
import AlterCheckLogic from '../src/static/app/pages/client/alter-check/alter-check'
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

describe('チェック済みAlterDDLの整形', () => {
  const sqlFile = (fileName: string, content = 'alter table member add foo int;'): PlaysqlMigrationAlterResult_SQLFilePart => ({
    fileName,
    content,
  })

  describe('unreleasedDir', () => {
    it('unreleasedDir がないときは空のファイル一覧を返すこと', () => {
      expect(AlterCheckLogic.prepareUnreleasedDir(undefined)).toEqual({ checkedDDLFiles: [] })
    })

    it('SQLファイルだけを、閉じた状態で一覧にすること', () => {
      const unreleasedDir = AlterCheckLogic.prepareUnreleasedDir({
        checkedFiles: [sqlFile('READONLY_alter-schema.sql'), sqlFile('READONLY_memo.txt')],
      })

      expect(unreleasedDir.checkedDDLFiles).toHaveLength(1)
      expect(unreleasedDir.checkedDDLFiles[0]).toMatchObject({ fileName: 'READONLY_alter-schema.sql', showsContent: false })
    })

    it('表示用の内容は前後の空白を除いて先頭に改行を入れ、ハイライトすること', () => {
      const unreleasedDir = AlterCheckLogic.prepareUnreleasedDir({ checkedFiles: [sqlFile('alter-schema.sql', '  alter table member;  ')] })

      const content = unreleasedDir.checkedDDLFiles[0].content
      expect(content.startsWith('\n')).toBe(true)
      expect(content).toContain('<span class="token keyword">alter</span>')
      expect(content.endsWith(';</span>')).toBe(true)
    })
  })

  describe('checkedZip', () => {
    it('checkedZip がないときは空のzipを返すこと', () => {
      expect(AlterCheckLogic.prepareCheckedZip(undefined, { checkedDDLFiles: [] })).toEqual({ fileName: '', checkedDDLFiles: [] })
    })

    it('unreleasedDir に同名のファイルがあるときは除外すること', () => {
      const unreleasedDir = AlterCheckLogic.prepareUnreleasedDir({ checkedFiles: [sqlFile('READONLY_alter-schema.sql')] })

      const checkedZip = AlterCheckLogic.prepareCheckedZip(
        { fileName: 'checked-alter-to-20190422-2332.zip', checkedFiles: [sqlFile('alter-schema.sql'), sqlFile('alter-schema-sea.sql')] },
        unreleasedDir
      )

      expect(checkedZip.fileName).toBe('checked-alter-to-20190422-2332.zip')
      expect(checkedZip.checkedDDLFiles.map((file) => file.fileName)).toEqual(['alter-schema-sea.sql'])
    })
  })
})
