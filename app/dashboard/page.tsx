'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Scissors, Upload, Youtube, Twitch, Play, Clock, Download,
  MoreHorizontal, Plus, Zap, Home, Film, Settings, CreditCard,
  ChevronRight, Sparkles, ArrowRight, X, AlertCircle
} from 'lucide-react'
import { submitVideo, createCheckout, API_URL } from '@/app/lib/api'

// ── past reels from localStorage ───────────────────────────────────────────
interface SavedReel {
  job_id: string
  source: string
  created: string
  clip_count: number
}

function useSavedReels() {
  const [reels, setReels] = useState<SavedReel[]>([])
  useEffect(() => {
    try {
      const raw = localStorage.getItem('cliply_reels')
      if (raw) setReels(JSON.parse(raw))
    } catch {}
  }, [])
  return reels
}

// ── Sidebar ─────────────────────────────────────────────────────────────────
function Sidebar({ onUpgrade }: { onUpgrade: () => void }) {
  return (
    <aside className="hidden lg:flex flex-col w-60 min-h-screen bg-bg-surface border-r border-border-subtle fixed left-0 top-0 z-40">
      <div className="p-6 border-b border-border-subtle">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-bright to-accent flex items-center justify-center">
            <Scissors className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-700 text-xl text-ink-primary tracking-tight">
            Clip<span className="text-accent-bright">ly</span>
          </span>
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {[
          { icon: Home, label: 'Dashboard', active: true },
          { icon: Film, label: 'My Reels', active: false },
          { icon: CreditCard, label: 'Billing', active: false },
          { icon: Settings, label: 'Settings', active: false },
        ].map(({ icon: Icon, label, active }) => (
          <button
            key={label}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
              active
                ? 'bg-accent/15 text-accent-bright border border-accent/25'
                : 'text-ink-secondary hover:text-ink-primary hover:bg-bg-elevated'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </nav>
      <div className="p-4">
        <div className="glass rounded-xl p-4 border border-border">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-ink-secondary">Free tier</span>
            <span className="text-xs font-mono text-accent-bright">0/1 used</span>
          </div>
          <div className="h-1.5 bg-bg-elevated rounded-full overflow-hidden mb-3">
            <div className="h-full w-0 bg-gradient-to-r from-hot to-accent rounded-full" />
          </div>
          <p className="text-xs text-ink-muted mb-3">1 free export per month.</p>
          <button
            onClick={onUpgrade}
            className="btn-primary w-full text-center text-xs text-white py-2 rounded-lg flex items-center justify-center gap-1.5"
          >
            Upgrade to Pro <Zap className="w-3 h-3" />
          </button>
        </div>
      </div>
    </aside>
  )
}

// ── Upload zone ──────────────────────────────────────────────────────────────
function UploadZone({ onSubmit }: { onSubmit: (fd: FormData) => void }) {
  const [tab, setTab] = useState<'upload' | 'url'>('upload')
  const [dragging, setDragging] = useState(false)
  const [url, setUrl] = useState('')
  const [sensitivity, setSensitivity] = useState('medium')
  const [clipLength, setClipLength] = useState('45')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [captions, setCaptions] = useState(true)
  const fileRef = useRef<HTMLInputElement>(null)

  const buildFormData = () => {
    const fd = new FormData()
    if (tab === 'url') {
      if (!url.trim()) { setError('Please paste a YouTube or Twitch URL'); return null }
      fd.append('url', url.trim())
    } else {
      if (!file) { setError('Please select a video file'); return null }
      fd.append('file', file)
    }
    fd.append('sensitivity', sensitivity)
    fd.append('clip_length', clipLength)
    fd.append('add_captions', captions ? 'true' : 'false')
    return fd
  }

  const handleSubmit = async () => {
    setError('')
    const fd = buildFormData()
    if (!fd) return
    setLoading(true)
    try {
      await onSubmit(fd)
    } catch (e: any) {
      setError(e.message || 'Failed to start processing')
      setLoading(false)
    }
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) { setFile(f); setTab('upload') }
  }

  return (
    <div className="glass rounded-2xl border border-border overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-border-subtle">
        {(['upload', 'url'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-3.5 text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              tab === t
                ? 'text-ink-primary border-b-2 border-accent-bright bg-accent/5'
                : 'text-ink-muted hover:text-ink-secondary'
            }`}
          >
            {t === 'upload' ? <Upload className="w-4 h-4" /> : <Youtube className="w-4 h-4" />}
            {t === 'upload' ? 'Upload file' : 'Paste URL'}
          </button>
        ))}
      </div>

      <div className="p-8">
        {tab === 'upload' ? (
          <div
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300 ${
              dragging ? 'drag-active' : 'border-border hover:border-accent/30 hover:bg-accent/3'
            }`}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}
          >
            <input
              ref={fileRef}
              type="file"
              accept="video/mp4,video/quicktime,.mp4,.mov"
              className="hidden"
              onChange={e => { if (e.target.files?.[0]) setFile(e.target.files[0]) }}
            />
            <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-4">
              <Upload className="w-7 h-7 text-accent-bright" />
            </div>
            {file ? (
              <>
                <p className="text-ink-primary font-medium mb-1 truncate px-4">{file.name}</p>
                <p className="text-sm text-ink-muted">{(file.size / 1e6).toFixed(1)} MB</p>
              </>
            ) : (
              <>
                <p className="text-ink-primary font-medium mb-1">Drop your video here</p>
                <p className="text-sm text-ink-muted mb-4">MP4 or MOV · up to 10 min on free tier</p>
                <span className="inline-block text-xs text-accent-bright border border-accent/30 bg-accent/10 rounded-full px-4 py-1.5">
                  Browse files
                </span>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <label className="text-xs font-medium text-ink-secondary uppercase tracking-wider block mb-2">
              YouTube or Twitch URL
            </label>
            <div className="flex items-center gap-3 bg-bg-elevated border border-border rounded-xl px-4 focus-within:border-accent/40 transition-colors">
              {url.includes('twitch') ? (
                <Twitch className="w-4 h-4 text-purple-400 flex-shrink-0" />
              ) : (
                <Youtube className="w-4 h-4 text-red-400 flex-shrink-0" />
              )}
              <input
                type="text"
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="flex-1 bg-transparent py-4 text-sm text-ink-primary placeholder:text-ink-muted outline-none font-mono"
              />
              {url && (
                <button onClick={() => setUrl('')} className="text-ink-muted hover:text-ink-primary">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Settings row */}
        <div className="grid grid-cols-2 gap-3 mt-5">
          <div>
            <label className="text-xs font-medium text-ink-secondary uppercase tracking-wider block mb-2">
              Detection sensitivity
            </label>
            <select
              value={sensitivity}
              onChange={e => setSensitivity(e.target.value)}
              className="w-full bg-bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm text-ink-primary outline-none"
            >
              <option value="high">High (more clips)</option>
              <option value="medium">Medium (balanced)</option>
              <option value="low">Low (fewer clips)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-ink-secondary uppercase tracking-wider block mb-2">
              Clip length
            </label>
            <select
              value={clipLength}
              onChange={e => setClipLength(e.target.value)}
              className="w-full bg-bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm text-ink-primary outline-none"
            >
              <option value="30">30 seconds</option>
              <option value="45">45 seconds</option>
              <option value="60">60 seconds</option>
              <option value="90">90 seconds (Pro)</option>
            </select>
          </div>
        </div>

        {/* Captions toggle */}
        <button
          type="button"
          onClick={() => setCaptions(c => !c)}
          className={`mt-4 w-full flex items-center justify-between px-4 py-3.5 rounded-xl border transition-all duration-200 ${
            captions
              ? 'bg-accent/10 border-accent/35 text-ink-primary'
              : 'bg-bg-elevated border-border text-ink-muted hover:border-accent/20'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${captions ? 'bg-accent/20' : 'bg-bg-base'}`}>
              {/* CC icon */}
              <svg className={`w-4 h-4 ${captions ? 'text-accent-bright' : 'text-ink-muted'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="5" width="20" height="14" rx="2"/>
                <path d="M8 12h2m2 0h2M8 15h1m2 0h4"/>
              </svg>
            </div>
            <div className="text-left">
              <div className={`text-sm font-medium ${captions ? 'text-ink-primary' : 'text-ink-secondary'}`}>
                Auto-captions
              </div>
              <div className="text-xs text-ink-muted">Bold white text · word-timed · burned in</div>
            </div>
          </div>
          {/* Toggle pill */}
          <div className={`w-10 h-5 rounded-full border transition-all flex items-center flex-shrink-0 ${
            captions ? 'bg-accent/40 border-accent/50 justify-end' : 'bg-bg-base border-border justify-start'
          }`}>
            <div className={`w-3.5 h-3.5 rounded-full m-0.5 transition-colors ${captions ? 'bg-accent-bright' : 'bg-ink-muted'}`} />
          </div>
        </button>

        {error && (
          <div className="mt-4 flex items-center gap-2 text-sm text-hot bg-hot/10 border border-hot/20 rounded-xl px-4 py-3">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="btn-primary w-full mt-5 py-3.5 rounded-xl text-sm font-medium text-white flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Starting analysis...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Analyze & Generate Highlight Reel
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  )
}

// ── Past reels card ──────────────────────────────────────────────────────────
function ReelCard({ reel }: { reel: SavedReel }) {
  return (
    <div className="glass glass-hover rounded-2xl border border-border overflow-hidden group">
      <div className="aspect-video bg-gradient-to-br from-bg-elevated to-bg-base relative flex items-center justify-center">
        <Link href={`/preview?job=${reel.job_id}`}>
          <div className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
            <Play className="w-5 h-5 text-white ml-0.5" fill="currentColor" />
          </div>
        </Link>
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-black/50 backdrop-blur-sm rounded-full px-2.5 py-1">
          <Zap className="w-3 h-3 text-accent-bright" />
          <span className="text-[10px] text-white/70">{reel.clip_count} clips</span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-medium text-sm text-ink-primary mb-1 truncate">{reel.source}</h3>
        <div className="flex items-center gap-3 text-xs text-ink-muted mb-3">
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {reel.created}</span>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/preview?job=${reel.job_id}`}
            className="flex-1 text-center text-xs py-2 rounded-lg bg-accent/15 border border-accent/25 text-accent-bright hover:bg-accent/25 transition-colors font-medium"
          >
            Preview
          </Link>
          <a
            href={`${API_URL}/clips/${reel.job_id}/reel.mp4`}
            download
            className="flex-1 text-center text-xs py-2 rounded-lg bg-bg-elevated border border-border text-ink-secondary hover:text-ink-primary flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </a>
        </div>
      </div>
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const router = useRouter()
  const savedReels = useSavedReels()

  const handleUpgrade = async () => {
    try {
      const origin = window.location.origin
      const { url } = await createCheckout(`${origin}/success`, `${origin}/dashboard`)
      window.location.href = url
    } catch (e: any) {
      alert(e.message)
    }
  }

  const handleSubmit = async (fd: FormData) => {
    const { job_id } = await submitVideo(fd)
    // Persist to history
    try {
      const prev: any[] = JSON.parse(localStorage.getItem('cliply_reels') || '[]')
      prev.unshift({ job_id, source: fd.get('url') || fd.get('file'), created: 'Just now', clip_count: 0 })
      localStorage.setItem('cliply_reels', JSON.stringify(prev.slice(0, 20)))
    } catch {}
    router.push(`/processing?job=${job_id}`)
  }

  return (
    <div className="min-h-screen bg-bg-base flex">
      <Sidebar onUpgrade={handleUpgrade} />

      <main className="flex-1 lg:ml-60 min-h-screen">
        <header className="sticky top-0 z-30 bg-bg-base/80 backdrop-blur-xl border-b border-border-subtle px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-display font-600 text-xl text-ink-primary">Dashboard</h1>
            <p className="text-xs text-ink-muted mt-0.5">Upload a video or paste a URL to generate your reel</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleUpgrade}
              className="btn-primary text-xs text-white px-4 py-2 rounded-xl flex items-center gap-1.5"
            >
              Upgrade <Zap className="w-3 h-3" />
            </button>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-bright to-accent flex items-center justify-center text-xs font-bold text-white">
              U
            </div>
          </div>
        </header>

        <div className="p-6 max-w-6xl">
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-5">
              <Plus className="w-4 h-4 text-accent-bright" />
              <h2 className="font-display font-600 text-lg text-ink-primary">New reel</h2>
            </div>
            <UploadZone onSubmit={handleSubmit} />
          </div>

          {savedReels.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-ink-muted" />
                  <h2 className="font-display font-600 text-lg text-ink-primary">Past reels</h2>
                  <span className="text-xs text-ink-muted bg-bg-elevated border border-border rounded-full px-2 py-0.5">
                    {savedReels.length}
                  </span>
                </div>
                <button className="text-xs text-ink-secondary hover:text-ink-primary flex items-center gap-1">
                  View all <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {savedReels.map(r => <ReelCard key={r.job_id} reel={r} />)}
              </div>
            </div>
          )}

          {savedReels.length === 0 && (
            <div className="text-center py-16 text-ink-muted">
              <Film className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Your completed reels will appear here</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
