'use client'

import { Suspense } from 'react'
import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  Scissors, Download, GripVertical, X, Check,
  Zap, RotateCcw, ArrowLeft, AlertCircle, Loader2
} from 'lucide-react'
import { getJob, assetUrl, createCheckout, type Job, type Clip } from '@/app/lib/api'
import { CaptionPlayerDynamic } from '@/components/captions/CaptionPlayerDynamic'
import { CaptionEditorPanel } from '@/components/captions/CaptionEditorPanel'
import type { CaptionStyle, WordToken } from '@/app/lib/caption-types'
import { DEFAULT_CAPTION_STYLE } from '@/app/lib/caption-types'

type LocalClip = Clip & { included: boolean }

function TypeBadge({ type }: { type: Clip['type'] }) {
  const s = {
    audio:   'text-accent-bright bg-accent/15 border-accent/30',
    keyword: 'text-cool bg-cool/10 border-cool/30',
    scene:   'text-purple-400 bg-purple-500/10 border-purple-500/30',
  }
  return (
    <span className={`text-[10px] font-mono border rounded-full px-2 py-0.5 ${s[type]}`}>
      {type}
    </span>
  )
}

function ScoreRing({ score, type }: { score: number; type: Clip['type'] }) {
  const c = type === 'audio' ? '#a78bfa' : type === 'keyword' ? '#22d3ee' : '#c084fc'
  return (
    <div className="relative w-9 h-9 flex-shrink-0">
      <svg className="w-9 h-9 -rotate-90" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
        <circle cx="18" cy="18" r="14" fill="none" stroke={c}
          strokeWidth="3" strokeDasharray={`${score * 0.879} 87.9`} strokeLinecap="round" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono font-600 text-ink-primary">
        {score}
      </span>
    </div>
  )
}

// ── Video player ──────────────────────────────────────────────────────────────
function VideoPlayer({
  clip,
  captionStyle,
  editedWords,
}: {
  clip: LocalClip
  captionStyle: CaptionStyle
  editedWords: WordToken[]
}) {
  const src = assetUrl(clip.url)
  const durationSeconds = parseInt(clip.duration) || 45
  const hasWords = editedWords.length > 0

  if (!src) {
    return (
      <div className="glass rounded-2xl overflow-hidden border border-border aspect-video flex items-center justify-center">
        <span className="text-ink-muted text-sm">No video URL</span>
      </div>
    )
  }

  return (
    <div className="glass rounded-2xl overflow-hidden border border-border">
      <div className="flex items-center justify-between px-4 pt-3 pb-1">
        <div className="flex items-center gap-2">
          <TypeBadge type={clip.type} />
          <span className="font-mono text-xs text-ink-muted">{clip.time}</span>
        </div>
        {hasWords && (
          <span className="text-[10px] bg-amber-500/15 border border-amber-500/30 text-amber-400 rounded-full px-2 py-0.5 font-mono">
            animated captions
          </span>
        )}
      </div>
      <div className="px-4 pb-4">
        <CaptionPlayerDynamic
          src={src}
          words={hasWords ? editedWords : undefined}
          durationSeconds={durationSeconds}
          captionStyle={captionStyle}
        />
      </div>
    </div>
  )
}

// ── Export panel ──────────────────────────────────────────────────────────────
function ExportPanel({ job, clips }: { job: Job; clips: LocalClip[] }) {
  const [quality, setQuality] = useState('1080p')
  const [exporting, setExporting] = useState(false)
  const [exported, setExported] = useState(false)
  const [exportProgress, setExportProgress] = useState('')

  const included = clips.filter(c => c.included)

  const handleExport = async () => {
    if (!job.reel_url) return
    if (quality === '4K') {
      alert('4K export requires a Pro subscription.')
      return
    }

    setExporting(true)
    setExported(false)
    setExportProgress(quality === '1080p' ? 'Preparing download…' : `Transcoding to ${quality}…`)

    try {
      const exportUrl = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001'}/api/jobs/${job.id}/export/${quality}`
      const res = await fetch(exportUrl)
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Export failed' }))
        throw new Error(err.detail)
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `cliply-reel-${quality}.mp4`
      a.click()
      URL.revokeObjectURL(url)
      setExported(true)
    } catch (e: any) {
      alert(e.message || 'Export failed')
    } finally {
      setExporting(false)
      setExportProgress('')
    }
  }

  const handleUpgrade = async () => {
    try {
      const origin = window.location.origin
      const { url } = await createCheckout(`${origin}/success`, `${origin}/preview?job=${job.id}`)
      window.location.href = url
    } catch (e: any) {
      alert(e.message)
    }
  }

  return (
    <div className="glass rounded-2xl border border-border p-6 sticky top-24">
      <h3 className="font-display font-600 text-base text-ink-primary mb-5 flex items-center gap-2">
        <Download className="w-4 h-4 text-accent-bright" /> Export Reel
      </h3>

      <div className="grid grid-cols-2 gap-3 mb-5">
        {[
          { label: 'Clips', value: included.length },
          { label: 'Source', value: (job.source || '').slice(0, 14) || '—' },
        ].map(({ label, value }) => (
          <div key={label} className="bg-bg-elevated rounded-xl p-3 border border-border-subtle">
            <div className="text-[10px] text-ink-muted uppercase tracking-wider mb-1">{label}</div>
            <div className="text-sm font-mono font-500 text-ink-primary truncate">{value}</div>
          </div>
        ))}
      </div>

      <div className="mb-5">
        <label className="text-xs text-ink-muted uppercase tracking-wider block mb-2">Quality</label>
        <div className="grid grid-cols-3 gap-1.5">
          {['720p', '1080p', '4K'].map(q => (
            <button
              key={q}
              onClick={() => setQuality(q)}
              className={`py-2 rounded-lg text-xs font-mono transition-all border ${
                quality === q ? 'bg-accent/20 border-accent/40 text-accent-bright' : 'border-border text-ink-muted'
              }`}
            >
              {q}
              {q === '4K' && <span className="block text-[9px] text-hot">Pro</span>}
            </button>
          ))}
        </div>
      </div>

      {job.reel_url ? (
        exported ? (
          <div className="w-full py-3.5 rounded-xl bg-green-500/15 border border-green-500/30 flex items-center justify-center gap-2 text-sm font-medium text-green-400">
            <Check className="w-4 h-4" /> Download started!
          </div>
        ) : (
          <button
            onClick={handleExport}
            disabled={exporting || included.length === 0}
            className="btn-primary w-full py-3.5 rounded-xl text-sm font-medium text-white flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {exporting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {exportProgress || 'Exporting…'}
              </>
            ) : (
              <><Download className="w-4 h-4" /> Download {quality} Reel</>
            )}
          </button>
        )
      ) : (
        <div className="w-full py-3.5 rounded-xl bg-bg-elevated border border-border text-sm text-ink-muted text-center">
          Reel not yet ready
        </div>
      )}

      <p className="text-center text-xs text-ink-muted mt-3">
        Free tier · watermark included ·{' '}
        <button onClick={handleUpgrade} className="text-accent-bright hover:underline">Upgrade</button>{' '}
        to remove
      </p>

      <div className="mt-4 pt-4 border-t border-border-subtle">
        <button
          onClick={handleUpgrade}
          className="w-full py-2.5 rounded-xl border border-border text-xs text-accent-bright hover:bg-accent/10 transition-all flex items-center justify-center gap-2"
        >
          <Zap className="w-3.5 h-3.5" /> Upgrade to Pro — $9/mo
        </button>
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
function PreviewContent() {
  const searchParams = useSearchParams()
  const jobId = searchParams.get('job')

  const [job, setJob] = useState<Job | null>(null)
  const [clips, setClips] = useState<LocalClip[]>([])
  const [selected, setSelected] = useState<LocalClip | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dragOver, setDragOver] = useState<number | null>(null)

  // Caption editor state
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>(DEFAULT_CAPTION_STYLE)
  const [editedWords, setEditedWords] = useState<WordToken[]>([])

  // Sync editedWords when selected clip changes
  useEffect(() => {
    setEditedWords(selected?.words ?? [])
  }, [selected?.id])

  useEffect(() => {
    if (!jobId) { setError('No job ID'); setLoading(false); return }
    getJob(jobId)
      .then(j => {
        setJob(j)
        const lc: LocalClip[] = j.clips.map(c => ({ ...c, included: true }))
        setClips(lc)
        if (lc.length > 0) {
          setSelected(lc[0])
          setEditedWords(lc[0].words ?? [])
        }
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [jobId])

  const toggle = (id: string) => {
    setClips(prev => prev.map(c => c.id === id ? { ...c, included: !c.included } : c))
  }

  const remove = (id: string) => {
    const next = clips.filter(c => c.id !== id)
    setClips(next)
    if (selected?.id === id && next.length > 0) setSelected(next[0])
  }

  const move = (from: number, to: number) => {
    const next = [...clips]
    const [m] = next.splice(from, 1)
    next.splice(to, 0, m)
    setClips(next)
  }

  const handleSelectClip = useCallback((clip: LocalClip) => {
    setSelected(clip)
    setEditedWords(clip.words ?? [])
  }, [])

  if (loading) return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center">
      <Loader2 className="w-8 h-8 text-accent-bright animate-spin" />
    </div>
  )

  if (error || !job) return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-8">
      <div className="glass rounded-2xl p-8 border border-hot/30 bg-hot/5 text-center max-w-md">
        <AlertCircle className="w-10 h-10 text-hot mx-auto mb-4" />
        <h2 className="font-display font-600 text-lg text-ink-primary mb-2">Could not load reel</h2>
        <p className="text-sm text-ink-secondary mb-6">{error || 'Job data missing'}</p>
        <Link href="/dashboard" className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white">
          ← Back to dashboard
        </Link>
      </div>
    </div>
  )

  const included = clips.filter(c => c.included)
  const selectedHasCaptions = editedWords.length > 0

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-bg-base/90 backdrop-blur-xl border-b border-border-subtle">
        <div className="max-w-screen-xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink-primary transition-colors">
              <ArrowLeft className="w-4 h-4" /> Dashboard
            </Link>
            <div className="w-px h-4 bg-border" />
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-accent-bright to-accent flex items-center justify-center">
                <Scissors className="w-3 h-3 text-white" />
              </div>
              <span className="font-display font-600 text-sm text-ink-primary truncate max-w-xs">
                {job.source || 'Highlight Reel'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-ink-muted font-mono">{included.length} clips included</span>
            <button
              onClick={() => setClips(clips.map(c => ({ ...c, included: true })))}
              className="text-sm text-ink-secondary hover:text-ink-primary flex items-center gap-1.5 px-3 py-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-screen-xl mx-auto w-full px-6 py-6 grid lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_360px] gap-6">
        {/* Left */}
        <div className="space-y-6 min-w-0">
          {/* Player */}
          {selected && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="font-display font-600 text-base text-ink-primary">Preview</h2>
                  <p className="text-xs text-ink-muted">Click a clip below to preview it</p>
                </div>
              </div>
              <VideoPlayer
                clip={selected}
                captionStyle={captionStyle}
                editedWords={editedWords}
              />
            </div>
          )}

          {/* Caption editor — shown when selected clip has captions */}
          {selected && selectedHasCaptions && (
            <CaptionEditorPanel
              captionStyle={captionStyle}
              onChange={setCaptionStyle}
              words={editedWords}
              onWordsChange={setEditedWords}
            />
          )}

          {/* Clip timeline strip */}
          {included.length > 0 && (
            <div>
              <h2 className="font-display font-600 text-base text-ink-primary mb-3 flex items-center gap-2">
                Clip Timeline
                <span className="text-xs font-mono font-400 text-ink-muted">Drag to reorder</span>
              </h2>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {included.map((clip, i) => (
                  <div
                    key={clip.id}
                    draggable
                    onDragStart={() => setDragIndex(i)}
                    onDragOver={e => { e.preventDefault(); setDragOver(i) }}
                    onDrop={e => { e.preventDefault(); if (dragIndex !== null) move(dragIndex, i); setDragIndex(null); setDragOver(null) }}
                    onDragEnd={() => { setDragIndex(null); setDragOver(null) }}
                    onClick={() => { handleSelectClip(clip); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                    className={`relative flex-shrink-0 w-36 cursor-pointer rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                      selected?.id === clip.id ? 'border-accent-bright scale-[1.02] shadow-[0_0_20px_rgba(167,139,250,0.3)]'
                      : 'border-border hover:border-accent/40'
                    }`}
                  >
                    {clip.thumbnail_url ? (
                      <img src={assetUrl(clip.thumbnail_url)} alt="" className="w-full aspect-video object-cover" />
                    ) : (
                      <div className="w-full aspect-video bg-bg-elevated" />
                    )}
                    <div className="absolute inset-0 flex items-end p-1.5">
                      <div className="w-full bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1.5 flex justify-between">
                        <span className="text-[9px] font-mono text-white/80">{clip.time}</span>
                        <span className="text-[9px] font-mono text-white/60">{clip.duration}</span>
                      </div>
                    </div>
                    <div className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-accent/80 flex items-center justify-center text-[9px] font-bold text-white">
                      {i + 1}
                    </div>
                    <div className="absolute top-1.5 right-1.5 bg-black/40 rounded p-0.5">
                      <GripVertical className="w-3 h-3 text-white/50" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All clips table */}
          <div>
            <h2 className="font-display font-600 text-base text-ink-primary mb-3 flex items-center gap-2">
              All Detected Clips
              <span className="text-xs font-mono font-400 text-ink-muted">Toggle to include / exclude</span>
            </h2>
            {clips.length === 0 ? (
              <div className="text-center py-10 text-ink-muted text-sm">No clips found</div>
            ) : (
              <div className="space-y-2">
                {clips.map((clip, i) => (
                  <div
                    key={clip.id}
                    draggable
                    onDragStart={() => setDragIndex(i)}
                    onDragOver={e => { e.preventDefault(); setDragOver(i) }}
                    onDrop={e => { e.preventDefault(); if (dragIndex !== null) move(dragIndex, i); setDragIndex(null); setDragOver(null) }}
                    onDragEnd={() => { setDragIndex(null); setDragOver(null) }}
                    className={`glass rounded-xl p-3.5 border transition-all flex items-center gap-4 ${
                      clip.included ? 'border-border' : 'border-border-subtle opacity-50'
                    } ${dragOver === i ? 'border-accent/40' : ''}`}
                  >
                    <GripVertical className="w-4 h-4 text-ink-muted cursor-grab flex-shrink-0" />

                    <div
                      className="w-16 h-9 rounded-lg flex-shrink-0 cursor-pointer overflow-hidden border border-border"
                      onClick={() => { handleSelectClip(clip); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                    >
                      {clip.thumbnail_url ? (
                        <img src={assetUrl(clip.thumbnail_url)} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-bg-elevated" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono text-sm text-accent-bright">{clip.time}</span>
                        <TypeBadge type={clip.type} />
                      </div>
                      <div className="text-xs text-ink-secondary truncate">{clip.reason}</div>
                    </div>

                    <ScoreRing score={clip.score} type={clip.type} />
                    <span className="text-xs font-mono text-ink-muted flex-shrink-0 w-8 text-right">{clip.duration}</span>

                    <button
                      onClick={() => toggle(clip.id)}
                      className={`w-10 h-5 rounded-full border transition-all flex items-center flex-shrink-0 ${
                        clip.included ? 'bg-accent/40 border-accent/50 justify-end' : 'bg-bg-elevated border-border justify-start'
                      }`}
                    >
                      <div className={`w-3.5 h-3.5 rounded-full m-0.5 ${clip.included ? 'bg-accent-bright' : 'bg-ink-muted'}`} />
                    </button>

                    <button onClick={() => remove(clip.id)} className="text-ink-muted hover:text-hot transition-colors flex-shrink-0">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Export */}
        <div>
          <ExportPanel job={job} clips={clips} />
        </div>
      </div>
    </div>
  )
}

export default function PreviewPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg-base flex items-center justify-center"><div className="w-8 h-8 border-2 border-accent/30 border-t-accent-bright rounded-full animate-spin" /></div>}>
      <PreviewContent />
    </Suspense>
  )
}
