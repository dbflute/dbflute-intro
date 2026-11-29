import DatabaseInfo from '../src/static/app/pages/client/database-info/database-info'

describe('DatabaseInfo のフォーム初期値', () => {
  it('メインスキーマの接続設定をフォームに詰めること', () => {
    const form = DatabaseInfo.buildForm({
      mainSchemaSettings: { url: 'jdbc:mysql://localhost:3306/maihamadb', schema: 'maihamadb', user: 'maihamadb', password: 'secret' },
    } as DfpropSettingsResult)

    expect(form).toEqual({ url: 'jdbc:mysql://localhost:3306/maihamadb', schema: 'maihamadb', user: 'maihamadb', password: 'secret' })
  })

  test.each([
    ['設定がない', undefined],
    ['メインスキーマの設定がない', {} as DfpropSettingsResult],
    ['項目が未設定', { mainSchemaSettings: {} } as DfpropSettingsResult],
  ])('%sときは空文字で埋めること', (_name, settings) => {
    expect(DatabaseInfo.buildForm(settings)).toEqual({ url: '', schema: '', user: '', password: '' })
  })
})
