/** Last synced copy of the data, kept on this device (IndexedDB) so the app opens offline. */
const open = () => new Promise<IDBDatabase>((ok, fail) => {
  const r = indexedDB.open('zyfestyle', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('cache')
  r.onsuccess = () => ok(r.result)
  r.onerror = () => fail(r.error)
})
async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T | undefined> {
  try {
    const db = await open()
    return await new Promise((ok, fail) => {
      const tx = db.transaction('cache', mode), req = fn(tx.objectStore('cache'))
      tx.oncomplete = () => { db.close(); ok(req.result as T) }
      tx.onerror = () => { db.close(); fail(tx.error) }
    })
  } catch { return undefined } // private browsing: just work without offline copies
}
export const readCache = <T,>(key: string) => run<T>('readonly', (s) => s.get(key))
export const writeCache = (key: string, value: unknown) => run('readwrite', (s) => s.put(value, key))
export const clearCache = () => run('readwrite', (s) => s.clear())
