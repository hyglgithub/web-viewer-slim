import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent, FormEvent } from 'react'
import FileViewer, { type FileViewerHandle } from '@file-viewer/react'
import {
  clearRecent,
  fileFromRecent,
  formatBytes,
  listRecent,
  relativeTime,
  rememberFile,
  removeRecent,
  type RecentEntry
} from './recent'
import { SAMPLE_FILE } from './sample'

type ThemeMode = 'light' | 'dark' | 'system'
type SearchPhase = 'idle' | 'searching' | 'complete' | 'failed'
type SearchResult = {
  query?: string
  total?: number
  currentIndex?: number
  matches?: unknown[]
  current?: unknown
} | null

const ACCEPT_EXTENSIONS: readonly string[] = [
  'pdf',
  'doc', 'docx', 'rtf', 'odt',
  'xls', 'xlsx', 'xlsm', 'xlsb', 'csv', 'ods',
  'pptx', 'pptm', 'ppsx',
  'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'avif', 'ico', 'tif', 'tiff',
  'txt', 'md', 'markdown', 'json', 'jsonc', 'json5', 'js', 'mjs', 'cjs', 'ts', 'tsx', 'jsx',
  'css', 'html', 'htm', 'xml', 'yaml', 'yml', 'toml', 'ini', 'log', 'sh', 'bash', 'sql',
  'py', 'go', 'rs', 'java', 'c', 'cpp', 'cc', 'h', 'hpp', 'cs', 'php', 'rb', 'swift', 'kt',
  'diff', 'patch', 'vue', 'svelte'
]

const ACCEPT_ATTR = ACCEPT_EXTENSIONS.map(extension => `.${extension}`).join(',')

const extensionOf = (name: string) => {
  const index = name.lastIndexOf('.')
  return index === -1 ? '' : name.slice(index + 1).toLowerCase()
}

const systemPrefersDark = () => (
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
)

function LayersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m12 3.2 8.2 4.2-8.2 4.2-8.2-4.2L12 3.2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="m3.8 12 8.2 4.2 8.2-4.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m3.8 16.6 8.2 4.2 8.2-4.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function HistoryIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.2 9.1A8.2 8.2 0 1 1 3.8 13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M4.2 4.6v4.5h4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 8.1v4.3l2.9 1.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.2" stroke="currentColor" strokeWidth="1.7" />
      <path d="m15.4 15.4 4.1 4.1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 4.8v9.4m0 0 3.8-3.8M12 14.2 8.2 10.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.5 16.4v1.7a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function ChevronIcon({ direction }: { direction: 'up' | 'down' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={direction === 'up' ? 'm7 14.5 5-5 5 5' : 'm7 9.5 5 5 5-5'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M10.2 13.8a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7l-1.4 1.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.8 10.2a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.4-1.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ZoomOutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="5.8" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 10.5h5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="m14.9 14.9 4.3 4.3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function ZoomInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="5.8" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 10.5h5M10.5 8v5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="m14.9 14.9 4.3 4.3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function FitIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 4.8H4.8V9M15 4.8h4.2V9M9 19.2H4.8V15M15 19.2h4.2V15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m6.5 6.5 11 11m0-11-11 11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 14.3A7.7 7.7 0 0 1 9.7 4a8.1 8.1 0 1 0 10.3 10.3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  )
}

export default function App() {
  const [file, setFile] = useState<File | null>(SAMPLE_FILE)
  const [remote, setRemote] = useState<{ url: string; name: string } | null>(null)
  const [panelMode, setPanelMode] = useState<'link' | 'recent' | null>(null)
  const [capsuleHidden, setCapsuleHidden] = useState(false)
  const [urlDraft, setUrlDraft] = useState('')
  const [urlError, setUrlError] = useState('')
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('file-viewer-theme')
    return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system'
  })
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [recent, setRecent] = useState<RecentEntry[]>([])
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResult, setSearchResult] = useState<SearchResult>(null)
  const [searchPhase, setSearchPhase] = useState<SearchPhase>('idle')
  const [searchPending, setSearchPending] = useState(false)
  const [zoomScale, setZoomScale] = useState(1)
  const viewerRef = useRef<FileViewerHandle>(null)
  const viewerContainerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchTriggerRef = useRef<HTMLButtonElement>(null)
  const searchPopoverRef = useRef<HTMLFormElement>(null)
  const sourceCardRef = useRef<HTMLElement>(null)
  const fileCapsuleRef = useRef<HTMLDivElement>(null)
  const dragDepth = useRef(0)
  const capsuleScrollRoots = useRef(new WeakSet<EventTarget>())
  const capsuleScrollTops = useRef(new WeakMap<Element, number>())
  const capsuleScrollState = useRef({ accum: 0, lastDelta: 0 })
  const panelOpenRef = useRef(false)
  const searchOpenRef = useRef(false)

  const syncZoomNow = useCallback(() => {
    const state = viewerRef.current?.getZoomState()
    if (state?.scale) setZoomScale(state.scale)
  }, [])

  // The official viewer-demo ships these rules in the component stylesheet
  // (FileViewer.vue) and ShadowFileViewer injects that sheet into the shadow
  // root once at mount. The React package we use does not ship the rules, so
  // mirror the same approach: one static style per shadow host, no DOM walk.
  const ensureSearchStyles = useCallback(() => {
    const container = viewerContainerRef.current
    if (!container) return
    // Shadow mode keeps the document DOM inside the shadow root, so the light
    // DOM under the wrapper is only a handful of elements.
    const hosts = [container, ...Array.from(container.querySelectorAll('*'))]
    for (const host of hosts) {
      const shadow = host.shadowRoot
      if (!shadow || shadow.querySelector('style[data-fv-search]')) continue
      const style = document.createElement('style')
      style.setAttribute('data-fv-search', '1')
      style.textContent = [
        '.flyfish-search-match{padding:0 2px;border-radius:4px;background:rgba(255,214,102,.72);color:inherit;box-shadow:0 0 0 1px rgba(185,128,0,.14)}',
        '.flyfish-search-match--active{background:rgba(47,191,122,.82);box-shadow:0 0 0 2px rgba(30,132,83,.24)}',
        // core injects `.file-viewer-web-shell *{box-sizing:border-box}` into the
        // shadow root, overriding pdf.js's content-box rule for `.pdfViewer *`.
        // The 9px page border then makes the text layer 18px taller than the
        // page, shifting highlight/caret boxes and breaking scroll-to-match.
        '.file-viewer-web-shell .pdfViewer,.file-viewer-web-shell .pdfViewer *,.file-viewer-web-shell .pdfViewer ::before,.file-viewer-web-shell .pdfViewer ::after{box-sizing:content-box}'
      ].join('')
      shadow.appendChild(style)
    }
  }, [])

  // Top bar: reveal on scroll up, tuck away on scroll down (Material/Headroom
  // convention) with a small touch-slop tolerance to avoid jitter.
  const onViewerScroll = useCallback((event: Event) => {
    const element = event.target instanceof Element ? event.target : document.scrollingElement
    if (!element) return
    const top = Math.max(0, element.scrollTop)
    const tops = capsuleScrollTops.current
    const previous = tops.get(element) ?? 0
    tops.set(element, top)
    const delta = top - previous
    if (!delta) return
    const state = capsuleScrollState.current
    const reveal = () => {
      state.accum = 0
      state.lastDelta = 0
      setCapsuleHidden(false)
    }
    if (
      top <= 32 ||
      panelOpenRef.current ||
      searchOpenRef.current ||
      fileCapsuleRef.current?.contains(document.activeElement)
    ) {
      reveal()
      return
    }
    if (Math.sign(delta) !== Math.sign(state.lastDelta)) state.accum = 0
    state.lastDelta = delta
    state.accum += delta
    if (state.accum > 12) setCapsuleHidden(true)
    else if (state.accum < -6) setCapsuleHidden(false)
  }, [])

  // Shadow mode keeps the scroll container inside the viewer's shadow root;
  // scroll events don't cross that boundary, so bind each discovered root.
  const attachViewerScroll = useCallback(() => {
    const container = viewerContainerRef.current
    if (!container) return
    const visit = (root: Element | ShadowRoot) => {
      for (const el of Array.from(root.querySelectorAll('*'))) {
        const shadow = el.shadowRoot
        if (!shadow) continue
        if (!capsuleScrollRoots.current.has(shadow)) {
          capsuleScrollRoots.current.add(shadow)
          shadow.addEventListener('scroll', onViewerScroll, { capture: true, passive: true })
        }
        visit(shadow)
      }
    }
    visit(container)
  }, [onViewerScroll])

  useEffect(() => {
    setCapsuleHidden(false)
    capsuleScrollState.current = { accum: 0, lastDelta: 0 }
    capsuleScrollTops.current = new WeakMap()
  }, [file, remote])

  useEffect(() => {
    panelOpenRef.current = panelMode !== null
    if (panelMode) {
      capsuleScrollState.current = { accum: 0, lastDelta: 0 }
      setCapsuleHidden(false)
    }
  }, [panelMode])

  useEffect(() => {
    searchOpenRef.current = searchOpen
    if (searchOpen) setCapsuleHidden(false)
  }, [searchOpen])

  useEffect(() => {
    attachViewerScroll()
    const container = viewerContainerRef.current
    if (!container) return
    const observer = new MutationObserver(() => attachViewerScroll())
    observer.observe(container, { childList: true, subtree: true })
    const timer = window.setTimeout(attachViewerScroll, 500)
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [attachViewerScroll, file, remote])

  useEffect(() => {
    let active = true
    listRecent().then(entries => {
      if (active) setRecent(entries)
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      document.documentElement.dataset.theme = theme === 'system'
        ? (media.matches ? 'dark' : 'light')
        : theme
    }
    apply()
    localStorage.setItem('file-viewer-theme', theme)
    if (theme !== 'system') return
    media.addEventListener?.('change', apply)
    return () => media.removeEventListener?.('change', apply)
  }, [theme])

  useEffect(() => {
    if (!error) return
    const timer = window.setTimeout(() => setError(''), 4000)
    return () => window.clearTimeout(timer)
  }, [error])

  useEffect(() => {
    setSearchOpen(false)
    setSearchQuery('')
    setSearchResult(null)
    setSearchPhase('idle')
    setSearchPending(false)
  }, [file, remote])

  useEffect(() => {
    if (!file && !remote) return
    setZoomScale(1)
    const timer = window.setTimeout(() => {
      ensureSearchStyles()
      syncZoomNow()
    }, 300)
    return () => window.clearTimeout(timer)
  }, [file, remote, ensureSearchStyles, syncZoomNow])

  useEffect(() => {
    if (!searchOpen) return
    const input = searchInputRef.current
    input?.focus()
    input?.select()
  }, [searchOpen])

  const openPicker = useCallback(() => {
    setPanelMode(null)
    inputRef.current?.click()
  }, [])

  const openSample = () => {
    setPanelMode(null)
    setRemote(null)
    setFile(SAMPLE_FILE)
  }

  const acceptFile = useCallback((next: File) => {
    const extension = extensionOf(next.name)
    if (!ACCEPT_EXTENSIONS.includes(extension)) {
      setError(`暂不支持 .${extension || '未知'} 格式`)
      return
    }
    setError('')
    setPanelMode(null)
    setRemote(null)
    setFile(next)
    rememberFile(next).then(setRecent)
  }, [])

  const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.files?.[0]
    if (next) acceptFile(next)
    event.target.value = ''
  }

  const onDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragDepth.current += 1
    if (event.dataTransfer.types.includes('Files')) setDragging(true)
  }

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setDragging(false)
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragDepth.current = 0
    setDragging(false)
    const next = event.dataTransfer.files?.[0]
    if (next) acceptFile(next)
  }

  const openRecent = (entry: RecentEntry) => {
    const next = fileFromRecent(entry)
    if (!next) {
      setError(`「${entry.name}」需要重新选择文件`)
      openPicker()
      return
    }
    setError('')
    setPanelMode(null)
    setRemote(null)
    setFile(next)
    rememberFile(next).then(setRecent)
  }

  const togglePanel = (mode: 'link' | 'recent') => {
    if (panelMode === mode) {
      setPanelMode(null)
      return
    }
    setPanelMode(mode)
    setUrlError('')
  }

  const submitUrl = (event: FormEvent) => {
    event.preventDefault()
    const raw = urlDraft.trim()
    let resolved: URL | null = null
    try {
      resolved = new URL(raw, window.location.href)
    } catch {
      resolved = null
    }
    if (!resolved || !/^https?:$/.test(resolved.protocol) || !raw) {
      setUrlError('请输入有效的文件链接或相对路径。')
      return
    }
    const name = decodeURIComponent(resolved.pathname.split('/').filter(Boolean).pop() || '')
    if (!name || !ACCEPT_EXTENSIONS.includes(extensionOf(name))) {
      setUrlError('请输入有效的文件链接或相对路径。')
      return
    }
    setUrlError('')
    setError('')
    setPanelMode(null)
    setFile(null)
    setRemote({ url: resolved.href, name })
  }

  const dismissRecent = (id: string) => {
    removeRecent(id).then(setRecent)
  }

  const clearAllRecent = () => {
    clearRecent().then(() => setRecent([]))
  }

  const updateSearchQuery = (value: string) => {
    const previous = searchQuery.trim()
    setSearchQuery(value)
    const query = value.trim()
    if (query === previous) return
    const hadSearch = searchPhase !== 'idle'
    setSearchResult(null)
    setSearchPhase('idle')
    if (hadSearch) viewerRef.current?.clearDocumentSearch().catch(() => {})
  }

  const openSearch = () => {
    if (!file && !remote) return
    if (searchOpen) {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
      return
    }
    setSearchOpen(true)
  }

  const runSearch = async () => {
    const query = searchQuery.trim()
    if (!query) {
      setSearchResult(null)
      setSearchPhase('idle')
      viewerRef.current?.clearDocumentSearch().catch(() => {})
      return
    }
    if (searchPending) return
    ensureSearchStyles()
    setSearchPending(true)
    setSearchPhase('searching')
    try {
      const state = await viewerRef.current?.searchDocument(query) ?? null
      setSearchResult(!state?.query || state.query === query ? state : null)
      setSearchPhase('complete')
    } catch {
      setSearchPhase('failed')
    } finally {
      setSearchPending(false)
    }
  }

  const stepSearch = async (direction: 'next' | 'previous') => {
    if (searchPending || !searchCanNavigate) return
    setSearchPending(true)
    try {
      const state = direction === 'next'
        ? await viewerRef.current?.nextSearchResult()
        : await viewerRef.current?.previousSearchResult()
      setSearchResult(state ?? null)
      setSearchPhase('complete')
    } catch {
      setSearchPhase('failed')
    } finally {
      setSearchPending(false)
    }
  }

  const closeSearch = (restoreFocus = false) => {
    setSearchOpen(false)
    setSearchResult(null)
    setSearchPhase('idle')
    if (restoreFocus) {
      window.requestAnimationFrame(() => searchTriggerRef.current?.focus())
    }
    viewerRef.current?.clearDocumentSearch().catch(() => {})
  }

  useEffect(() => {
    if (!searchOpen) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (searchPopoverRef.current?.contains(target) || searchTriggerRef.current?.contains(target)) return
      closeSearch()
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [searchOpen])

  useEffect(() => {
    if (!panelMode) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (sourceCardRef.current?.contains(target)) return
      if (fileCapsuleRef.current?.contains(target)) return
      setPanelMode(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [panelMode])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // Always swallow Ctrl/Cmd+F, like the official demo. Otherwise the
      // browser's own find bar stays open and paints its native highlights
      // (pink active match in Edge) at stale positions over the viewer.
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'f') {
        event.preventDefault()
        if (!file && !remote) return
        if (searchOpen) closeSearch(true)
        else openSearch()
        return
      }
      if (event.key === 'Escape' && searchOpen) {
        event.preventDefault()
        closeSearch(true)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [searchOpen, file, remote])

  const downloadFile = () => {
    if (!file && !remote) return
    if (remote) {
      const anchor = document.createElement('a')
      anchor.href = remote.url
      anchor.target = '_blank'
      anchor.rel = 'noopener'
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      return
    }
    if (!file) return
    const url = URL.createObjectURL(file)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = file.name
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const zoomAction = async (action: 'in' | 'out' | 'reset' | 'fit') => {
    const handle = viewerRef.current
    if (!handle) return
    try {
      if (action === 'in') {
        const state = await handle.zoomIn()
        if (state?.scale) setZoomScale(state.scale)
      } else if (action === 'out') {
        const state = await handle.zoomOut()
        if (state?.scale) setZoomScale(state.scale)
      } else if (action === 'reset') {
        const state = await handle.resetZoom()
        if (state?.scale) setZoomScale(state.scale)
      } else {
        await handle.fitToView()
      }
    } catch {
      // Renderer without zoom support.
    }
    window.setTimeout(syncZoomNow, 200)
  }

  const viewerOptions = useMemo(() => ({
    theme,
    styleIsolation: 'shadow' as const,
    toolbar: false,
    search: { enabled: true }
  }), [theme])

  const isDark = theme === 'dark' || (theme === 'system' && systemPrefersDark())
  const sourceName = file?.name ?? remote?.name ?? ''
  const extension = sourceName ? extensionOf(sourceName) : ''
  const hasSource = Boolean(file || remote)
  const searchTotal = searchResult?.total ?? searchResult?.matches?.length ?? 0
  const searchSummary = searchPhase === 'searching'
    ? '正在搜索…'
    : searchPhase === 'failed'
      ? '搜索失败'
      : searchPhase === 'complete'
        ? (searchTotal > 0 ? `${(searchResult?.currentIndex ?? 0) + 1}/${searchTotal}` : '无匹配结果')
        : ''
  const searchCanNavigate = !searchPending && searchPhase === 'complete' && searchTotal > 0

  return (
    <div
      className={`app${dragging ? ' is-dragging' : ''}`}
      onDragEnter={onDragEnter}
      onDragOver={event => event.preventDefault()}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <section className="viewer-shell">
        <div className="viewer" ref={viewerContainerRef}>
          <FileViewer
            key={file ? `${file.name}:${file.lastModified}:${file.size}` : remote!.url}
            ref={viewerRef}
            file={file ?? undefined}
            url={remote?.url}
            options={viewerOptions}
          />
        </div>

        {(panelMode === 'link' || panelMode === 'recent') && (
          <aside ref={sourceCardRef} className="source-card" role="dialog" aria-label={panelMode === 'link' ? '从链接打开' : '最近打开'}>
            <header className="source-panel-header">
              <span>
                <strong>{panelMode === 'link' ? '从链接打开' : '最近打开'}</strong>
                {panelMode === 'link' && <small>支持相对路径、子目录和完整 URL</small>}
              </span>
            </header>

            {panelMode === 'link' && (
              <form className="source-command" noValidate onSubmit={submitUrl}>
                <label className="field-label" htmlFor="preview-url">地址</label>
                <div className="source-command-row">
                  <input
                    id="preview-url"
                    className="compact-field"
                    type="url"
                    inputMode="url"
                    autoComplete="url"
                    placeholder="输入文件地址"
                    value={urlDraft}
                    aria-invalid={urlError ? true : undefined}
                    aria-describedby={urlError ? 'preview-url-error' : undefined}
                    onChange={event => {
                      setUrlDraft(event.target.value)
                      if (urlError) setUrlError('')
                    }}
                  />
                  <button type="submit" className="source-preview-button">预览</button>
                </div>
                {urlError && (
                  <p id="preview-url-error" className="source-command-error" role="alert">{urlError}</p>
                )}
              </form>
            )}

            {panelMode === 'recent' && (
              <div className="source-recent">
                {recent.length > 0 ? (
                  <>
                    <ul className="recent-list source-recent-list">
                      {recent.map(entry => (
                        <li className="recent-item" key={entry.id}>
                          <button
                            type="button"
                            className="recent-open"
                            title={entry.name}
                            onClick={() => openRecent(entry)}
                          >
                            <span className="recent-badge">{extensionOf(entry.name).toUpperCase().slice(0, 4) || 'FILE'}</span>
                            <span className="recent-copy">
                              <strong>{entry.name}</strong>
                              <span className="recent-meta">
                                <span>{formatBytes(entry.size)}</span>
                                <time>{relativeTime(entry.openedAt)}</time>
                              </span>
                            </span>
                          </button>
                          <button
                            type="button"
                            className="recent-dismiss"
                            aria-label={`移除 ${entry.name}`}
                            onClick={() => dismissRecent(entry.id)}
                          >
                            <XIcon />
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button type="button" className="source-recent-clear" onClick={clearAllRecent}>清空最近记录</button>
                  </>
                ) : (
                  <p className="recent-empty">暂无最近打开的文件</p>
                )}
              </div>
            )}
          </aside>
        )}

        {hasSource && (
          <div className={`top-file-capsule${capsuleHidden ? ' is-hidden' : ''}`} inert={capsuleHidden || undefined}>
            <div ref={fileCapsuleRef} className="file-capsule">
              <button
                type="button"
                className="file-capsule-main"
                data-tooltip="打开文件"
                aria-label="打开文件"
                onClick={openPicker}
              >
                <span className="file-badge">{extension.toUpperCase().slice(0, 4) || 'FILE'}</span>
                <span className="file-capsule-name">{sourceName}</span>
              </button>
              <button
                type="button"
                className={`file-capsule-action${panelMode === 'link' ? ' is-active' : ''}`}
                aria-pressed={panelMode === 'link'}
                onClick={() => togglePanel('link')}
              >
                <LinkIcon />
                <span>粘贴链接</span>
              </button>
              <button
                type="button"
                className={`file-capsule-action${panelMode === 'recent' ? ' is-active' : ''}`}
                aria-pressed={panelMode === 'recent'}
                onClick={() => togglePanel('recent')}
              >
                <HistoryIcon />
                <span>最近打开</span>
              </button>
            </div>
          </div>
        )}

        {hasSource && (
          <>
            <nav className="action-rail" aria-label="预览操作">
              <button
                ref={searchTriggerRef}
                type="button"
                className={`rail-button${searchOpen ? ' is-active' : ''}`}
                data-tooltip={searchOpen ? undefined : '搜索'}
                aria-label="搜索文档"
                aria-pressed={searchOpen}
                onClick={openSearch}
              >
                <SearchIcon />
              </button>

              <button
                type="button"
                className="rail-button"
                data-tooltip="示例"
                aria-label="示例"
                onClick={openSample}
              >
                <LayersIcon />
              </button>

              <button
                type="button"
                className="rail-button"
                data-tooltip="主题"
                aria-label="切换主题"
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
              >
                {isDark ? <SunIcon /> : <MoonIcon />}
              </button>
              <button
                type="button"
                className="rail-button"
                data-tooltip="下载"
                aria-label="下载原文件"
                onClick={downloadFile}
              >
                <DownloadIcon />
              </button>
            </nav>

            {searchOpen && (
              <form
                ref={searchPopoverRef}
                className="viewer-search-popover"
                role="search"
                aria-label="文档搜索"
                onSubmit={event => {
                  event.preventDefault()
                  runSearch()
                }}
              >
                <div className="viewer-search-row">
                  <input
                    ref={searchInputRef}
                    className="viewer-search-query demo-field"
                    type="search"
                    enterKeyHint="search"
                    value={searchQuery}
                    placeholder="搜索当前文档"
                    aria-label="文档搜索"
                    onChange={event => updateSearchQuery(event.target.value)}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="viewer-search-clear demo-icon-button"
                      data-tooltip="清除搜索词"
                      aria-label="清除搜索词"
                      onClick={() => {
                        updateSearchQuery('')
                        window.requestAnimationFrame(() => searchInputRef.current?.focus())
                      }}
                    >
                      <XIcon />
                    </button>
                  )}
                </div>
                <span className="viewer-search-summary" role="status">{searchSummary}</span>
                <button
                  type="button"
                  className="viewer-search-previous demo-icon-button"
                  disabled={!searchCanNavigate}
                  data-tooltip="上一个搜索结果"
                  aria-label="上一个搜索结果"
                  onClick={() => stepSearch('previous')}
                >
                  <ChevronIcon direction="up" />
                </button>
                <button
                  type="button"
                  className="viewer-search-next demo-icon-button"
                  disabled={!searchCanNavigate}
                  data-tooltip="下一个搜索结果"
                  aria-label="下一个搜索结果"
                  onClick={() => stepSearch('next')}
                >
                  <ChevronIcon direction="down" />
                </button>
              </form>
            )}

            <div className="status-dock" aria-label="缩放控制">
              <button type="button" className="dock-button" data-tooltip="缩小" aria-label="缩小" onClick={() => zoomAction('out')}>
                <ZoomOutIcon />
              </button>
              <button
                type="button"
                className="dock-meter"
                data-tooltip="重置缩放"
                aria-label="重置缩放"
                onClick={() => zoomAction('reset')}
              >
                {Math.round(zoomScale * 100)}%
              </button>
              <button type="button" className="dock-button" data-tooltip="放大" aria-label="放大" onClick={() => zoomAction('in')}>
                <ZoomInIcon />
              </button>
              <button type="button" className="dock-button" data-tooltip="适配页面" aria-label="适配页面" onClick={() => zoomAction('fit')}>
                <FitIcon />
              </button>
            </div>
          </>
        )}
      </section>

      {dragging && <div className="drop-overlay"><div>松开即可预览</div></div>}
      {error && <div className="toast" role="alert">{error}</div>}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        hidden
        onChange={onInputChange}
      />
    </div>
  )
}
