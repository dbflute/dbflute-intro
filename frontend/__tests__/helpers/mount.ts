import * as riot from 'riot'

export type MountedComponent = {
  component: riot.RiotComponent
  container: HTMLElement
  firstUpdate: Promise<void>
  waitForNextUpdate: () => Promise<void>
  unmount: () => void
}

const mountedList: MountedComponent[] = []

export function mountComponent(wrapper: riot.RiotComponentWrapper, props: object = {}): MountedComponent {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const component = riot.component(wrapper)(container, props)

  const updateListeners: Array<() => void> = []
  const originalOnUpdated = component.onUpdated
  component.onUpdated = function (...args): void {
    originalOnUpdated?.apply(this, args)
    updateListeners.splice(0).forEach((listener) => listener())
  }
  const waitForNextUpdate = (): Promise<void> => new Promise<void>((resolve) => updateListeners.push(resolve))

  let unmounted = false
  const mounted: MountedComponent = {
    component,
    container,
    firstUpdate: waitForNextUpdate(),
    waitForNextUpdate,
    unmount: (): void => {
      if (unmounted) return
      unmounted = true
      component.unmount()
      container.remove()
    },
  }
  mountedList.push(mounted)
  return mounted
}

export function unmountAll(): void {
  mountedList.splice(0).forEach((mounted) => mounted.unmount())
}
