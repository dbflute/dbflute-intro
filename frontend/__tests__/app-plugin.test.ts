import { RiotComponent } from 'riot'

import plugin, { DBFluteIntroPlugin, ElementNotFoundError } from '../src/static/app/app-plugin'

function installPlugin(container: HTMLElement): DBFluteIntroPlugin {
  const component = { $: (selector: string) => container.querySelector(selector) } as unknown as RiotComponent
  return plugin(component) as unknown as DBFluteIntroPlugin
}

describe('classNames', () => {
  test.each([
    ['真のクラスだけを空白区切りで返すこと', { active: true, disabled: false, primary: true }, 'active primary'],
    ['すべて偽なら空文字を返すこと', { active: false, disabled: false }, ''],
    ['空オブジェクトなら空文字を返すこと', {}, ''],
  ])('%s', (_name, classes, expected) => {
    const component = installPlugin(document.createElement('div'))
    expect(component.classNames(classes)).toBe(expected)
  })
})

describe('要素の取得', () => {
  function buildContainer(): HTMLElement {
    const container = document.createElement('div')
    container.innerHTML = '<input ref="projectName" value="maihamadb" /><div ref="databaseCode" value="mysql"></div><div ref="empty"></div>'
    return container
  }

  it('elementAs は要素がないとき null を返すこと', () => {
    const component = installPlugin(buildContainer())
    expect(component.elementAs('[ref=notFound]')).toBeNull()
  })

  it('inputElementBy は selector に合致する input 要素を返すこと', () => {
    const component = installPlugin(buildContainer())
    expect(component.inputElementBy('[ref=projectName]').value).toBe('maihamadb')
  })

  it('inputElementBy は要素がないとき ElementNotFoundError を投げること', () => {
    const component = installPlugin(buildContainer())
    expect(() => component.inputElementBy('[ref=notFound]')).toThrow(ElementNotFoundError)
  })

  it('valueAttributeBy は value 属性の値を返すこと', () => {
    const component = installPlugin(buildContainer())
    expect(component.valueAttributeBy('[ref=databaseCode]')).toBe('mysql')
  })

  it('valueAttributeBy は value 属性がないとき空文字を返すこと', () => {
    const component = installPlugin(buildContainer())
    expect(component.valueAttributeBy('[ref=empty]')).toBe('')
  })

  it('valueAttributeBy は要素がないとき ElementNotFoundError を投げること', () => {
    const component = installPlugin(buildContainer())
    expect(() => component.valueAttributeBy('[ref=notFound]')).toThrow(ElementNotFoundError)
  })
})
