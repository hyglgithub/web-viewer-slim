export interface RecentEntry {
  id: string
  name: string
  size: number
  type: string
  lastModified: number
  openedAt: number
  blob: Blob | null
}

const DB_NAME = 'file-viewer-slim'
const DB_VERSION = 1
const STORE = 'recent'
const MAX_ITEMS = 8
const MAX_BLOB_BYTES = 20 * 1024 * 1024
const MAX_TOTAL_BYTES = 120 * 1024 * 1024

const openDb = (): Promise<IDBDatabase> => new Promise((resolve, reject) => {
  const request = indexedDB.open(DB_NAME, DB_VERSION)
  request.onupgradeneeded = () => {
    const db = request.result
    if (!db.objectStoreNames.contains(STORE)) {
      db.createObjectStore(STORE, { keyPath: 'id' })
    }
  }
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
})

const requestResult = <T>(request: IDBRequest<T>): Promise<T> => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
})

const transactionDone = (transaction: IDBTransaction): Promise<void> => new Promise((resolve, reject) => {
  transaction.oncomplete = () => resolve()
  transaction.onerror = () => reject(transaction.error)
  transaction.onabort = () => reject(transaction.error)
})

const idFor = (file: File) => {
  const identity = `${file.name.toLowerCase()}:${file.size}:${file.lastModified}`
  let hash = 0x811c9dc5
  for (let index = 0; index < identity.length; index += 1) {
    hash ^= identity.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return `f-${(hash >>> 0).toString(36)}`
}

const trimEntries = (entries: RecentEntry[], keepId: string): RecentEntry[] => {
  let total = 0
  const kept: RecentEntry[] = []
  for (const entry of entries) {
    const bytes = entry.blob?.size ?? 0
    const tooMany = kept.length >= MAX_ITEMS
    const tooLarge = entry.id !== keepId && total + bytes > MAX_TOTAL_BYTES
    if (tooMany || tooLarge) continue
    kept.push(entry)
    total += bytes
  }
  return kept
}

export const listRecent = async (): Promise<RecentEntry[]> => {
  try {
    const db = await openDb()
    const transaction = db.transaction(STORE, 'readonly')
    const done = transactionDone(transaction)
    const entries = await requestResult(transaction.objectStore(STORE).getAll() as IDBRequest<RecentEntry[]>)
    await done
    db.close()
    return entries.sort((a, b) => b.openedAt - a.openedAt)
  } catch {
    return []
  }
}

const writeEntry = async (entry: RecentEntry): Promise<RecentEntry[]> => {
  const db = await openDb()
  const transaction = db.transaction(STORE, 'readwrite')
  const done = transactionDone(transaction)
  const store = transaction.objectStore(STORE)
  const entries = await requestResult(store.getAll() as IDBRequest<RecentEntry[]>)
  const next = [entry, ...entries.filter(item => item.id !== entry.id)]
    .sort((a, b) => b.openedAt - a.openedAt)
  const kept = trimEntries(next, entry.id)
  store.clear()
  for (const item of kept) store.put(item)
  await done
  db.close()
  return kept
}

export const rememberFile = async (file: File): Promise<RecentEntry[]> => {
  const base: RecentEntry = {
    id: idFor(file),
    name: file.name,
    size: file.size,
    type: file.type,
    lastModified: file.lastModified,
    openedAt: Date.now(),
    blob: null
  }
  try {
    return await writeEntry({ ...base, blob: file.size <= MAX_BLOB_BYTES ? file : null })
  } catch {
    try {
      return await writeEntry({ ...base, blob: null })
    } catch {
      return listRecent()
    }
  }
}

export const removeRecent = async (id: string): Promise<RecentEntry[]> => {
  try {
    const db = await openDb()
    const transaction = db.transaction(STORE, 'readwrite')
    const done = transactionDone(transaction)
    transaction.objectStore(STORE).delete(id)
    await done
    db.close()
  } catch {
    // Ignore storage failures; the UI still refreshes from what is readable.
  }
  return listRecent()
}

export const clearRecent = async (): Promise<void> => {
  try {
    const db = await openDb()
    const transaction = db.transaction(STORE, 'readwrite')
    const done = transactionDone(transaction)
    transaction.objectStore(STORE).clear()
    await done
    db.close()
  } catch {
    // Ignore storage failures.
  }
}

export const fileFromRecent = (entry: RecentEntry): File | null => {
  if (!entry.blob) return null
  return new File([entry.blob], entry.name, {
    type: entry.type,
    lastModified: entry.lastModified
  })
}

export const relativeTime = (timestamp: number, now = Date.now()): string => {
  const diff = Math.max(0, now - timestamp)
  const minute = 60_000
  const hour = 60 * minute
  const day = 24 * hour
  if (diff < minute) return '刚刚'
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`
  if (diff < 7 * day) return `${Math.floor(diff / day)} 天前`
  return new Date(timestamp).toLocaleDateString('zh-CN')
}

export const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
