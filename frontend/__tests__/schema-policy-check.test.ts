import { BoundFunctions, queries, within } from '@testing-library/dom'
import userEvent from '@testing-library/user-event'

import { api } from '../src/static/app/api/api'
import SchemaPolicyCheck from '../src/static/app/pages/client/schema-policy-check/schema-policy-check.riot'
import { mockApiResolved } from './helpers/api-mock'
import { clientPropbase, failureLog, successLog } from './helpers/fixtures'
import { MountedComponent, mountComponent } from './helpers/mount'
import { stubSemanticUiDialogs } from './helpers/semantic-ui'

stubSemanticUiDialogs()

const TEST_PROJECT = 'maihamadb'

const baseSchemaPolicyResult: DfpropSchemapolicyResult = {
  wholeMap: {
    themeList: [
      { name: 'sameColumnNameIfSameColumnAlias', description: '同じカラム別名なら...', typeCode: 'SAME_NAME', isActive: true },
      { name: 'uniqueTableAlias', description: 'テーブル別名はユニーク...', typeCode: 'UNIQUE_ALIAS', isActive: false },
    ],
  },
  tableMap: {
    themeList: [{ name: 'hasPK', description: 'PKを持っていること', typeCode: 'HAS_PK', isActive: true }],
    statementList: [
      'if tableName is suffix:_HISTORY then bad => ヒストリー表のサフィックスはNG',
      'if firstDate is after:2018/05/01 then hasPK',
    ],
  },
  columnMap: {
    themeList: [{ name: 'upperCaseBasis', description: '大文字基本', typeCode: 'UPPER_CASE', isActive: true }],
    statementList: [],
  },
}

async function mountSchemaPolicyCheck(): Promise<MountedComponent & { view: BoundFunctions<typeof queries> }> {
  const mounted = mountComponent(SchemaPolicyCheck, { projectName: TEST_PROJECT })
  await mounted.firstUpdate
  return { ...mounted, view: within(mounted.container) }
}

beforeEach(() => {
  mockApiResolved({
    findSchemaPolicyDfprop: baseSchemaPolicyResult,
    findClientPropbase: clientPropbase(),
    findLatestTaskLog: null,
    editSchemaPolicyDfprop: undefined,
    deleteSchemapolicyStatement: undefined,
    moveSchemapolicyStatement: undefined,
    registerSchemapolicyStatement: 'built statement',
    getSchemapolicyStatementSubject: ['tableName', 'alias', 'firstDate'],
    executeTask: { success: true } as TaskExecuteResult,
  })
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('SchemaPolicyCheck 画面', () => {
  // -----------------------------------------------------
  //                                        Initial Render
  //                                        --------------
  describe('初期描画', () => {
    it('schemaPolicy 取得後、3つのタブと各テーマが描画されること', async () => {
      const { container } = await mountSchemaPolicyCheck()

      expect(container.querySelectorAll('su-tab')).toHaveLength(3)
      // Whole Schema Policy のテーマがレンダリングされている
      expect(container).toHaveTextContent('sameColumnNameIfSameColumnAlias')
      expect(container).toHaveTextContent('uniqueTableAlias')
    })

    it('Table タブのステートメント一覧がレンダリングされること', async () => {
      const { container } = await mountSchemaPolicyCheck()

      // statement 本体 (=> でコメントを除いた部分) が出ている
      expect(container).toHaveTextContent('if tableName is suffix:_HISTORY then bad')
      // コメント部 (=> 以降) が出ている
      expect(container).toHaveTextContent('ヒストリー表のサフィックスはNG')
    })

    it('登録フォームのトグルリンクは初期状態で "Add Statement" が表示されていること', async () => {
      const { container } = await mountSchemaPolicyCheck()

      const formWrappers = container.querySelectorAll('schema-policy-check-statement-form-wrapper')
      // Table と Column の2タブにラッパーがある
      expect(formWrappers.length).toBeGreaterThanOrEqual(1)
      const wrapper = within(formWrappers[0] as HTMLElement)
      expect(wrapper.getByText('Add Statement')).toBeInTheDocument()
      expect(wrapper.queryByText('Hide Form')).toBeNull()
    })
  })

  // -----------------------------------------------------
  //                                         Latest Result
  //                                         -------------
  describe('最新実行結果', () => {
    it('実行履歴がない場合は latest-result が描画されないこと', async () => {
      const { container } = await mountSchemaPolicyCheck()

      expect(container.querySelector('latest-result')).toBeNull()
    })

    it('成功ログがある場合は "Result: Success" (positive) が描画されること', async () => {
      mockApiResolved({ findLatestTaskLog: successLog('doc task ok') })

      const { container } = await mountSchemaPolicyCheck()

      expect(container.querySelector('.ui.positive.message')).toHaveTextContent('Result: Success')
    })

    it('失敗ログがある場合は "Result: Failure" (negative) が描画されること', async () => {
      mockApiResolved({ findLatestTaskLog: failureLog('doc task ng') })

      const { container } = await mountSchemaPolicyCheck()

      expect(container.querySelector('.ui.negative.message')).toHaveTextContent('Result: Failure')
    })

    it('違反ありのときは SchemaPolicy 結果 HTML へのリンクが描画されること', async () => {
      mockApiResolved({
        findClientPropbase: clientPropbase({ violatesSchemaPolicy: true }),
        findLatestTaskLog: failureLog('violation content'),
      })

      const { container } = await mountSchemaPolicyCheck()

      expect(container).toHaveTextContent('Open your SchemaPolicyCheck result (HTML)')
    })

    it('違反なしのときは SchemaPolicy 結果 HTML へのリンクは描画されないこと', async () => {
      mockApiResolved({ findLatestTaskLog: successLog('ok') })

      const { container } = await mountSchemaPolicyCheck()

      expect(container).not.toHaveTextContent('Open your SchemaPolicyCheck result (HTML)')
    })
  })

  // -----------------------------------------------------
  //                                          Theme Toggle
  //                                          ------------
  describe('テーマトグル', () => {
    it('Whole タブのテーマチェックボックス変更で editSchemaPolicy が呼ばれること', async () => {
      const user = userEvent.setup()
      const { container, waitForNextUpdate } = await mountSchemaPolicyCheck()

      // 最初の su-checkbox (Whole の最初のテーマ) の内部 input をクリック
      const input = container.querySelector('su-checkbox input[type=checkbox]') as HTMLInputElement
      expect(input).toBeInTheDocument()
      const themeUpdated = waitForNextUpdate()
      await user.click(input)
      await themeUpdated

      expect(api.editSchemaPolicyDfprop).toHaveBeenCalledWith(
        TEST_PROJECT,
        expect.objectContaining({
          wholeMap: { themeList: [{ typeCode: 'SAME_NAME', isActive: false }] },
          tableMap: { themeList: [] },
          columnMap: { themeList: [] },
        })
      )
    })
  })

  // -----------------------------------------------------
  //                                      Statement Delete
  //                                      ----------------
  describe('ステートメント削除', () => {
    it('削除アイコンクリックで suConfirm 後に deleteSchemapolicyStatement が呼ばれること', async () => {
      const user = userEvent.setup()
      const { container, waitForNextUpdate } = await mountSchemaPolicyCheck()

      // 最初の delete アイコンをクリック (suConfirm は stubSemanticUiDialogs で即 resolve される)
      const deleteIcon = container.querySelector('schema-policy-check-statement-list .delete.link.icon') as HTMLElement
      expect(deleteIcon).toBeInTheDocument()
      const deleteUpdated = waitForNextUpdate()
      await user.click(deleteIcon)
      await deleteUpdated

      expect(api.deleteSchemapolicyStatement).toHaveBeenCalledWith(
        TEST_PROJECT,
        expect.objectContaining({
          mapType: 'tableMap',
          statement: 'if tableName is suffix:_HISTORY then bad => ヒストリー表のサフィックスはNG',
        })
      )
    })
  })

  // -----------------------------------------------------
  //                                           Form Toggle
  //                                           -----------
  describe('登録フォームの開閉', () => {
    async function mountFormWrapper(): Promise<{ wrapperElement: HTMLElement; wrapper: BoundFunctions<typeof queries> }> {
      const { container } = await mountSchemaPolicyCheck()
      const wrapperElement = container.querySelector('schema-policy-check-statement-form-wrapper') as HTMLElement
      return { wrapperElement, wrapper: within(wrapperElement) }
    }

    it('"Add Statement" クリックでフォームが開き、リンクが "Hide Form" に切り替わること', async () => {
      const user = userEvent.setup()
      const { wrapperElement, wrapper } = await mountFormWrapper()

      await user.click(wrapper.getByText('Add Statement'))

      expect(await wrapper.findByText('Hide Form')).toBeInTheDocument()
      expect(wrapper.queryByText('Add Statement')).toBeNull()
      // 開いた後は form 本体が描画されている
      expect(wrapperElement.querySelector('schema-policy-check-statement-form')).toBeInTheDocument()
    })

    it('"Hide Form" クリックでフォームが閉じ、リンクが "Add Statement" に戻ること', async () => {
      const user = userEvent.setup()
      const { wrapperElement, wrapper } = await mountFormWrapper()

      await user.click(wrapper.getByText('Add Statement'))
      await user.click(await wrapper.findByText('Hide Form'))

      expect(await wrapper.findByText('Add Statement')).toBeInTheDocument()
      expect(wrapper.queryByText('Hide Form')).toBeNull()
      // form 本体は描画されていない
      expect(wrapperElement.querySelector('schema-policy-check-statement-form')).toBeNull()
    })
  })

  // -----------------------------------------------------
  //                                              Doc Task
  //                                              --------
  describe('SchemaPolicyCheck (doc task) 実行', () => {
    it('"Execute SchemaPolicyCheck" ボタンで api.executeTask("doc") が呼ばれること', async () => {
      const user = userEvent.setup()
      const { view, waitForNextUpdate } = await mountSchemaPolicyCheck()

      const taskStarted = waitForNextUpdate()
      await user.click(view.getByRole('button', { name: /Execute SchemaPolicyCheck/ }))
      await taskStarted

      expect(api.executeTask).toHaveBeenCalledWith(TEST_PROJECT, 'doc')
    })
  })
})
