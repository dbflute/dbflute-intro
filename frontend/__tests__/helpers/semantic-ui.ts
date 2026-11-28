import * as riot from 'riot'

// jsdom 上では semantic-ui-riot の suConfirm はモーダル UI が動かず Promise が resolve しないため、
// テスト用に即時 resolve する関数で上書きする (suToast も最低限のスタブを入れておく)
export function stubSemanticUiDialogs(): void {
  riot.install((component: riot.RiotComponent): riot.RiotComponent => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(component as any).suConfirm = (): Promise<void> => Promise.resolve()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(component as any).suToast = (): void => undefined
    return component
  })
}
