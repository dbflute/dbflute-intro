import LatestResult from '../src/static/app/pages/client/latest-result.riot'
import { mountComponent } from './helpers/mount'

describe('LatestResultの表示', () => {
  test.each([
    ['成功', true, 'Execution Result: Success', '.ui.positive.message'],
    ['失敗', false, 'Execution Result: Failure', '.ui.negative.message'],
  ])('%sの場合は結果種別とタイトルを表示する', (_name, success, resultTitle, selector) => {
    const { container } = mountComponent(LatestResult, {
      projectName: 'maihamadb',
      task: 'replaceSchema',
      showHeader: false,
      success,
      resultTitle,
      content: 'task log',
    })

    const result = container.querySelector(selector)
    expect(result).toBeInTheDocument()
    expect(result?.querySelector('.latest-result-title')).toHaveTextContent(resultTitle)
  })
})
