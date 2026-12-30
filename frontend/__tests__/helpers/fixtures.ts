export function successLog(content = 'success log'): LogLatestResult {
  return { fileName: 'dbflute_intro_task_success_20260901.log', content }
}

export function failureLog(content = 'failure log'): LogLatestResult {
  return { fileName: 'dbflute_intro_task_failure_20260901.log', content }
}

export function clientPropbase(overrides: Partial<ClientPropbaseResult> = {}): ClientPropbaseResult {
  return {
    projectName: 'maihamadb',
    databaseCode: 'mysql',
    hasSchemaHtml: false,
    hasHistoryHtml: false,
    hasSyncCheckResultHtml: false,
    hasAlterCheckResultHtml: false,
    violatesSchemaPolicy: false,
    ...overrides,
  } as ClientPropbaseResult
}
