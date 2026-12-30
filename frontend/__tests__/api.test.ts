import { extractMessages, handleError } from '../src/static/app/api/api'
import { isTaskLogSuccessful } from '../src/static/app/api/task-log'
import { subscribeShowResult } from '../src/static/app/app-events'

describe('extractMessages', () => {
  test.each([
    [
      'IntroのUnifiedFailureBean形式のmessagesが返されたとき、メッセージを配列へ正規化できること',
      { messages: { name: ['必須です'], email: ['形式が不正です'] } },
      ['必須です', '形式が不正です'],
    ],
    [
      'messages内に想定外のobjectがあるとき、JSON文字列として正規化できること',
      { messages: { detail: { code: 'INVALID_REQUEST' } } },
      ['{"code":"INVALID_REQUEST"}'],
    ],
    ['配列が返されたとき、各要素をメッセージとして正規化できること', ['エラー1', 'エラー2'], ['エラー1', 'エラー2']],
    ['plain textが返されたとき、配列へ正規化できること', 'Gateway Timeout', ['Gateway Timeout']],
    ['想定外のobjectが返されたとき、JSON文字列として正規化できること', { detail: 'unexpected' }, ['{"detail":"unexpected"}']],
    ['dataがないとき、フォールバックメッセージを返すこと', undefined, ['fallback message']],
  ])('%s', (_name, data, expected) => {
    expect(extractMessages(data, 'fallback message')).toEqual(expected)
  })
})

describe('ログファイル名によるタスク成否判定', () => {
  test.each([
    ['successを含むログファイル名なら成功と判定すること', 'dbflute_intro_doc_success_20260510.log', true],
    ['failureを含むログファイル名なら失敗と判定すること', 'dbflute_intro_doc_failure_20260510.log', false],
  ])('%s', (_name, fileName, expected) => {
    expect(isTaskLogSuccessful(fileName)).toBe(expected)
  })
})

describe('APIエラー時の結果表示', () => {
  const showResult = jest.fn()

  beforeAll(() => {
    subscribeShowResult(showResult)
  })

  beforeEach(() => {
    showResult.mockClear()
  })

  type HandledError = Parameters<typeof handleError>[0]

  function buildError(status?: number, data?: unknown): HandledError {
    return { response: status === undefined ? undefined : { status, data } } as HandledError
  }

  it('レスポンスがないときはネットワークエラーとして表示し、reject すること', async () => {
    const error = buildError()

    await expect(handleError(error)).rejects.toBe(error)

    expect(showResult).toHaveBeenCalledWith({
      header: 'Network Error',
      messages: ['Cannot access the server, retry later'],
      modalSize: 'large',
    })
  })

  test.each([
    ['401', 401, undefined, '401 Not Authorized', []],
    ['403', 403, undefined, '403 Forbidden', []],
    ['500', 500, 'stack trace', '500 Server Error', ['stack trace']],
    ['500 (本文なし)', 500, undefined, '500 Server Error', ['Server error occurred']],
    ['504', 504, undefined, '504 Gateway Timeout', ['Cannot access the server, retry later']],
    ['想定外の4xx', 418, undefined, 'Unknown Client Error: 418', ['Unexpected client error occurred']],
    ['想定外の5xx', 503, undefined, 'Unknown Server Error: 503', ['Cannot access the server, retry later']],
    ['4xx/5xx以外', 302, undefined, 'Unknown Error: 302', ['Unexpected error occurred']],
  ])('%sのときはステータスに応じたヘッダーとメッセージを表示すること', async (_name, status, data, header, messages) => {
    await expect(handleError(buildError(status, data))).rejects.toBeDefined()

    expect(showResult).toHaveBeenCalledWith({ header, messages, modalSize: 'large' })
  })

  describe('400 Bad Request', () => {
    it('バリデーションエラーのときは failureType をヘッダーに付けて small で表示すること', async () => {
      await expect(
        handleError(buildError(400, { failureType: 'VALIDATION_ERROR', messages: { _global: ['入力内容を確認してください'] } }))
      ).rejects.toBeDefined()

      expect(showResult).toHaveBeenCalledWith({
        header: '400 Bad Request: VALIDATION_ERROR',
        messages: ['入力内容を確認してください\r\n'],
        modalSize: 'small',
      })
    })

    it('バリデーション以外の failureType のときは large で表示すること', async () => {
      await expect(handleError(buildError(400, { failureType: 'BUSINESS_ERROR', messages: { _global: ['NG'] } }))).rejects.toBeDefined()

      expect(showResult).toHaveBeenCalledWith(expect.objectContaining({ header: '400 Bad Request: BUSINESS_ERROR', modalSize: 'large' }))
    })

    test.each([
      ['ラベルが定義された項目は、ラベルを付けて表示すること', { containerCode: ['必須です'] }, ['DI Container：必須です\r\n']],
      ['ドット区切りの項目は、末尾の項目名でラベルを引くこと', { 'client.containerCode': ['必須です'] }, ['DI Container：必須です\r\n']],
      ['ラベルが未定義の項目は、ラベルのキーをそのまま表示すること', { unknownField: ['必須です'] }, ['LABEL_unknownField：必須です\r\n']],
      ['_global のメッセージは、項目名なしで表示すること', { _global: ['エラー1', 'エラー2'] }, ['エラー1\r\n', 'エラー2\r\n']],
    ])('%s', async (_name, messages, expected) => {
      await expect(handleError(buildError(400, { failureType: 'VALIDATION_ERROR', messages }))).rejects.toBeDefined()

      expect(showResult).toHaveBeenCalledWith(expect.objectContaining({ messages: expected }))
    })

    it('Intro の形式でないときは本文からメッセージを取り出すこと', async () => {
      await expect(handleError(buildError(400, 'plain error'))).rejects.toBeDefined()

      expect(showResult).toHaveBeenCalledWith({ header: '400 Bad Request', messages: ['plain error'], modalSize: 'large' })
    })
  })
})
