import * as nodeCrypto from 'crypto'
import * as riot from 'riot'
import '@testing-library/jest-dom'

import 'semantic-ui-riot'
import './src/static/app/shared/i18n'
import introPlugin from './src/static/app/app-plugin'
import { unmountAll } from './__tests__/helpers/mount'

// riotの内部でwindow.cryptoが使用されるが、jestはデフォルトでcrypto関数を用意していないのでnodeのライブラリで関数定義しておく
Object.defineProperty(window, 'crypto', { value: nodeCrypto.webcrypto })

// jsdom には scrollIntoView が実装されていないので、何もしない関数で補っておく
Element.prototype.scrollIntoView = (): void => undefined

// index.htmlに合わせて、riotアプリのエントリーポイントとなる要素を予めdocument.bodyに仕込んでおく
const root = document.createElement('div')
root.setAttribute('id', 'root')
document.body.appendChild(root)

// 全てのComponentで共通的に利用する処理を登録する
riot.install(introPlugin)

afterEach(() => {
  unmountAll()
})
