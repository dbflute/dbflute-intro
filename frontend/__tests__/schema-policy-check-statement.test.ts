import StatementForm, { buildBody } from '../src/static/app/pages/client/schema-policy-check/schema-policy-check-statement-form'
import ExpectedField from '../src/static/app/pages/client/schema-policy-check/schema-policy-check-statement-form-expected-field'
import StatementList from '../src/static/app/pages/client/schema-policy-check/schema-policy-check-statement-list'

describe('ステートメントのコメント部分の扱い', () => {
  test.each([
    [
      'コメントあり',
      'if tableName is suffix:_HISTORY then bad => ヒストリー表はNG',
      true,
      'if tableName is suffix:_HISTORY then bad ',
      'ヒストリー表はNG',
    ],
    ['コメントなし', 'if firstDate is after:2018/05/01 then hasPK', false, 'if firstDate is after:2018/05/01 then hasPK', ''],
    ['区切りの直後に空白がない', 'if tableName is FOO then bad =>NG', true, 'if tableName is FOO then bad ', 'NG'],
  ])('%sのとき、本体とコメントを切り分けられること', (_name, statement, hasComment, body, comment) => {
    expect(StatementList.hasComment(statement)).toBe(hasComment)
    expect(StatementList.removeComment(statement)).toBe(body)
    expect(StatementList.extractComment(statement)).toBe(comment)
  })
})

describe('ステートメント登録のリクエストボディ', () => {
  type FormState = Parameters<typeof buildBody>[0]

  function buildState(overrides: Partial<FormState> = {}): FormState {
    return {
      ...StatementForm.state,
      subject: 'tableName',
      conditions: ['suffix:_HISTORY'],
      conditionMode: 'and',
      expectedFields: [{ id: '1', subjectVerb: 'bad', complement: '' }],
      expectedCondition: 'and',
      comment: 'ヒストリー表はNG',
      ...overrides,
    }
  }

  it('入力内容をそのままボディに詰めること', () => {
    expect(buildBody(buildState(), 'tableMap')).toEqual({
      type: 'tableMap',
      subject: 'tableName',
      condition: { operator: 'and', conditions: ['suffix:_HISTORY'] },
      expected: { operator: 'and', expected: ['bad'] },
      comment: 'ヒストリー表はNG',
    })
  })

  it('空の条件は除外すること', () => {
    const body = buildBody(buildState({ conditions: ['', 'prefix:MEMBER', ''], conditionMode: 'or' }), 'columnMap')

    expect(body.type).toBe('columnMap')
    expect(body.condition).toEqual({ operator: 'or', conditions: ['prefix:MEMBER'] })
  })

  it('期待値は補語があれば述語とつなげ、述語が未選択のものは除外すること', () => {
    const body = buildBody(
      buildState({
        expectedFields: [
          { id: '1', subjectVerb: 'tableName is', complement: 'prefix:MEMBER' },
          { id: '2', subjectVerb: null, complement: 'ignored' },
          { id: '3', subjectVerb: 'hasPK', complement: '' },
        ],
        expectedCondition: 'or',
      }),
      'tableMap'
    )

    expect(body.expected).toEqual({ operator: 'or', expected: ['tableName is prefix:MEMBER', 'hasPK'] })
  })
})

describe('期待値の述語の種類', () => {
  test.each([
    ['補語を取る述語', 'tableName is', true],
    ['補語を取らない述語', 'hasPK', false],
    ['未選択', null, false],
    ['定義にない述語', 'unknown', false],
  ])('%sのとき、補語の入力可否を判定できること', (_name, subjectVerb, expected) => {
    expect(ExpectedField.isHasIs(subjectVerb)).toBe(expected)
  })
})
