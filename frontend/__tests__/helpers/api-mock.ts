import { api } from '../../src/static/app/api/api'

type Api = typeof api
type ApiMethodName = {
  [K in keyof Api]: Api[K] extends (...args: never[]) => Promise<unknown> ? K : never
}[keyof Api]
type ResolvedValues = { [K in ApiMethodName]?: Awaited<ReturnType<Api[K]>> }

export function mockApiResolved(values: ResolvedValues): void {
  Object.entries(values).forEach(([name, value]) => {
    jest.spyOn(api, name as ApiMethodName).mockResolvedValue(value as any)
  })
}
