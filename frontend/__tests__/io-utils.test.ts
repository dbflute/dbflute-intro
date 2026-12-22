import { readFile } from '../src/static/app/shared/io-utils'

describe('readFile', () => {
  it('ファイルの中身をバイナリ文字列として読み込めること', async () => {
    const file = new Blob([new Uint8Array([0x50, 0x4b, 0x03, 0x04])])

    await expect(readFile(file)).resolves.toBe('PK\x03\x04')
  })

  it('読み込みに失敗したときは reject されること', async () => {
    const error = new ProgressEvent('error')
    jest.spyOn(FileReader.prototype, 'readAsBinaryString').mockImplementation(function (this: FileReader) {
      this.onerror?.(error as ProgressEvent<FileReader>)
    })

    await expect(readFile(new Blob(['content']))).rejects.toBe(error)

    jest.restoreAllMocks()
  })
})
