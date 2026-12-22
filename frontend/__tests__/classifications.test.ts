import Create from '../src/static/app/pages/create/create'
import Welcome from '../src/static/app/pages/welcome/welcome'

const classifications: IntroClassificationsResult = {
  targetDatabaseList: [
    {
      databaseCode: 'mysql',
      databaseName: 'MySQL',
      driverName: 'com.mysql.cj.jdbc.Driver',
      urlTemplate: 'jdbc:mysql://localhost:3306/',
      schemaRequired: false,
      schemaUpperCase: false,
      userInputAssist: true,
      embeddedJar: true,
    },
    {
      databaseCode: 'oracle',
      databaseName: 'Oracle',
      driverName: 'oracle.jdbc.OracleDriver',
      urlTemplate: 'jdbc:oracle:thin:@localhost:1521:',
      defaultSchema: 'MAIHAMADB',
      schemaRequired: true,
      schemaUpperCase: true,
      userInputAssist: true,
      embeddedJar: false,
    },
  ],
  targetLanguageList: [{ languageCode: 'java', languageName: 'Java' }],
  targetContainerList: [
    { containerCode: 'lasta_di', containerName: 'Lasta Di' },
    { containerCode: 'spring', containerName: 'Spring' },
  ],
}

const notSelected = { value: '', label: 'not selected', default: true }

describe.each([
  ['Welcome', Welcome.convertClassificationsForUI],
  ['Create', Create.convertClassificationsForUI],
])('%s の区分値変換', (_name, convertClassificationsForUI) => {
  it('データベースコードをキーにしたマップを作ること', () => {
    const { databaseMap } = convertClassificationsForUI(classifications)

    expect([...databaseMap.keys()]).toEqual(['mysql', 'oracle'])
    expect(databaseMap.get('oracle')).toBe(classifications.targetDatabaseList[1])
  })

  it('各ドロップダウンの選択肢は区分値の順に並び、末尾に未選択の選択肢が付くこと', () => {
    const { targetDatabaseItems, targetLanguageItems, targetContainerItems } = convertClassificationsForUI(classifications)

    expect(targetDatabaseItems).toEqual([
      { value: 'mysql', label: 'MySQL', default: false },
      { value: 'oracle', label: 'Oracle', default: false },
      notSelected,
    ])
    expect(targetLanguageItems).toEqual([{ value: 'java', label: 'Java', default: false }, notSelected])
    expect(targetContainerItems).toEqual([
      { value: 'lasta_di', label: 'Lasta Di', default: false },
      { value: 'spring', label: 'Spring', default: false },
      notSelected,
    ])
  })

  it('区分値が空のときは未選択の選択肢だけになること', () => {
    const result = convertClassificationsForUI({ targetDatabaseList: [], targetLanguageList: [], targetContainerList: [] })

    expect(result.databaseMap.size).toBe(0)
    expect(result.targetDatabaseItems).toEqual([notSelected])
    expect(result.targetLanguageItems).toEqual([notSelected])
    expect(result.targetContainerItems).toEqual([notSelected])
  })
})
