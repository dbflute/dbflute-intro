import { subscribeGlobalError, subscribeShowResult, triggerGlobalError, triggerShowResult } from '../src/static/app/app-events'

describe('アプリ内イベント', () => {
  it('triggerShowResult の内容が subscribeShowResult の購読者に届くこと', () => {
    const callback = jest.fn()
    subscribeShowResult(callback)

    triggerShowResult({ header: 'header', messages: ['message'], modalSize: 'small' })

    expect(callback).toHaveBeenCalledWith({ header: 'header', messages: ['message'], modalSize: 'small' })
  })

  it('triggerGlobalError のメッセージが subscribeGlobalError の購読者に届くこと', () => {
    const callback = jest.fn()
    subscribeGlobalError(callback)

    triggerGlobalError('global error')

    expect(callback).toHaveBeenCalledWith('global error')
  })
})
