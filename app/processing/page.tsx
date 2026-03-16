'use client'

import { Suspense } from 'react'
import { useEffect, useState, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  Scissors, CheckCircle2, Loader2, Mic, BarChart2, Film,
  Zap, ArrowRight, Clock, AlertCircle, Upload
} from 'lucide-react'
import { getJob, assetUrl, type Job, type Clip } from '@/app/lib/api'

const PIPELINE_STEPS = [
  { key: 'Uploading footage',          label: 'Uploading footage',         icon: Upload },
  { key: 'Analyzing audio peaks',      label: 'Analyzing audio peaks',     icon: BarChart2 },
  { key: 'Transcribing with Whisper',  label: 'Transcribing with Whisper', icon: Mic },
  { key: 'Detecting scene breaks',     label: 'Detecting scene breaks',    icon: Scissors },
  { key: 'Adding captions',            label: 'Adding captions',           icon: Mic },
  { key: 'Stitching highlight reel',   label: 'Stitching highlight reel',  icon: Zap },
]

function TypeBadge({ type }: { type: Clip['type'] }) {
  const styles = {
    audio:   'text-accent-bright bg-accent/15 border-accent/30',
    keyword: 'text-cool bg-cool/10 border-cool/30',
    scene:   'text-purple-400 bg-purple-500/10 border-purple-500/30',
  }
  return (
    <span className={`text-[10px] font-mono border rounded-full px-2 py-0.5 ${styles[type]}`}>
      {type}
    </span>
  )
}

function ScoreRing({ score, type }: { score: number; type: Clip['type'] }) {
  const color = type === 'audio' ? '#a78bfa' : type === 'keyword' ? '#22d3ee' : '#c084fc'
  const circ = 87.9
  return (
    <div className="relative w-10 h-10 flex-shrink-0">
      <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
        <circle cx="18" cy="18" r="14" fill="none" stroke={color}
          strokeWidth="3" strokeDasharray={`${score * circ / 100} ${circ}`} strokeLinecap="round" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono font-600 text-ink-primary">
        {score}
      </span>
    </div>
  )
}

function ProcessingContent() {
  const searchParams = useSearchParams()
  const jobId = searchParams.get('job')
  const router = useRouter()

  const [job, setJob] = useState<Job | null>(null)
  const [error, setError] = useState('')
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!jobId) { setError('No job ID in URL — go back to the dashboard'); return }

    const poll = async () => {
      try {
        const data = await getJob(jobId)
        setJob(data)

        if (data.status === 'complete') {
          clearInterval(pollRef.current!)
          // Save clip count to history
          try {
            const reels = JSON.parse(localStorage.getItem('cliply_reels') || '[]')
            const idx = reels.findIndex((r: any) => r.job_id === jobId)
            if (idx !== -1) {
              reels[idx].clip_count = data.clips.length
              localStorage.setItem('cliply_reels', JSON.stringify(reels))
            }
          } catch {}
          setTimeout(() => router.push(`/preview?job=${jobId}`), 1200)
        }

        if (data.status === 'error') {
          clearInterval(pollRef.current!)
          setError(data.error || 'Processing failed')
        }
      } catch (e: any) {
        // transient network error — keep polling
        console.warn('Poll error:', e.message)
      }
    }

    poll()
    pollRef.current = setInterval(poll, 1500)
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [jobId, router])

  const progress = job?.progress ?? 0
  const done = job?.status === 'complete'
  const clips = job?.clips ?? []

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">
      {/* Navbar */}
      <nav className="border-b border-border-subtle px-6 py-4 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-bright to-accent flex items-center justify-center">
            <Scissors className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-700 text-xl text-ink-primary tracking-tight">
            Clip<span className="text-accent-bright">ly</span>
          </span>
        </Link>
        <div className="flex items-center gap-2 text-xs text-ink-muted font-mono">
          <Clock className="w-3.5 h-3.5" />
          {job?.source ? `Processing · ${job.source}` : 'Processing…'}
        </div>
      </nav>

      {error ? (
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="glass rounded-2xl p-8 border border-hot/30 bg-hot/5 text-center max-w-md">
            <AlertCircle className="w-10 h-10 text-hot mx-auto mb-4" />
            <h2 className="font-display font-600 text-lg text-ink-primary mb-2">Processing failed</h2>
            <p className="text-sm text-ink-secondary mb-6">{error}</p>
            <Link href="/dashboard" className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white">
              ← Back to dashboard
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row">
          {/* Left: progress */}
          <div className="lg:w-1/2 p-8 lg:border-r border-border-subtle flex flex-col">
            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <h1 className="font-display font-700 text-2xl text-ink-primary">
                  {done ? 'Analysis complete!' : 'Analyzing your footage…'}
                </h1>
                <span className={`font-mono text-2xl font-600 tabular-nums ${done ? 'text-green-400' : 'gradient-text'}`}>
                  {progress}%
                </span>
              </div>
              <div className="h-2 bg-bg-elevated rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out progress-glow"
                  style={{
                    width: `${progress}%`,
                    background: done
                      ? 'linear-gradient(90deg, #22d3ee, #4ade80)'
                      : 'linear-gradient(90deg, #7c3aed, #a78bfa, #c4b5fd)',
                  }}
                />
              </div>
              {!done && job && (
                <p className="text-xs text-ink-muted mt-2 font-mono">{job.current_step}</p>
              )}
            </div>

            <div className="space-y-3 flex-1">
              {PIPELINE_STEPS.map(({ key, label, icon: Icon }) => {
                const isComplete = job?.steps_completed?.includes(key) || done
                const isActive   = job?.current_step === key && !done
                return (
                  <div
                    key={key}
                    className={`rounded-xl p-4 border transition-all duration-300 ${
                      isActive   ? 'bg-accent/8 border-accent/30 border-pulse'
                      : isComplete ? 'bg-bg-elevated/50 border-border-subtle'
                      : 'border-border-subtle opacity-40'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        isComplete ? 'bg-green-500/15 border border-green-500/30'
                        : isActive  ? 'bg-accent/15 border border-accent/30'
                        : 'bg-bg-elevated border border-border'
                      }`}>
                        {isComplete ? <CheckCircle2 className="w-4 h-4 text-green-400" />
                          : isActive ? <Loader2 className="w-4 h-4 text-accent-bright animate-spin" />
                          : <Icon className="w-4 h-4 text-ink-muted" />}
                      </div>
                      <span className={`text-sm font-medium ${
                        isComplete ? 'text-ink-secondary' : isActive ? 'text-ink-primary' : 'text-ink-muted'
                      }`}>{label}</span>
                      {isComplete && <span className="ml-auto text-xs text-ink-muted font-mono">done</span>}
                    </div>
                  </div>
                )
              })}
            </div>

            {done && (
              <div className="mt-6 animate-slide-up">
                <div className="glass rounded-xl p-4 border border-green-500/20 bg-green-500/5 mb-4 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-ink-primary">
                      Reel ready — {clips.length} highlight{clips.length !== 1 ? 's' : ''} found
                    </p>
                    <p className="text-xs text-ink-muted">Redirecting to preview…</p>
                  </div>
                </div>
                <Link
                  href={`/preview?job=${jobId}`}
                  className="btn-primary w-full text-center py-3.5 rounded-xl text-sm font-medium text-white flex items-center justify-center gap-2"
                >
                  Preview & Export Reel <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>

          {/* Right: live detection feed */}
          <div className="lg:w-1/2 p-8">
            <div className="flex items-center gap-2 mb-6">
              {!done && <div className="w-2 h-2 rounded-full bg-hot animate-pulse" />}
              <h2 className="font-display font-600 text-base text-ink-primary">Live detection feed</h2>
              {clips.length > 0 && (
                <span className="ml-auto text-xs font-mono text-accent-bright bg-accent/15 border border-accent/25 rounded-full px-2 py-0.5">
                  {clips.length} found
                </span>
              )}
            </div>

            {/* Timeline bar */}
            <div className="glass rounded-xl p-4 border border-border mb-5">
              <div className="text-xs text-ink-muted font-mono mb-2 flex justify-between">
                <span>0:00</span>
                <span>Timeline · {job?.source || '…'}</span>
                <span>end</span>
              </div>
              <div className="h-7 bg-bg-elevated rounded-lg relative overflow-hidden">
                <div
                  className="absolute top-0 left-0 h-full bg-gradient-to-r from-accent/30 to-accent/10 rounded-lg transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
                {clips.map((clip, i) => (
                  <div
                    key={clip.id}
                    className={`absolute top-0 h-full w-[4%] rounded-sm animate-fade-in ${
                      clip.type === 'audio' ? 'bg-accent-bright/70'
                      : clip.type === 'keyword' ? 'bg-cool/70'
                      : 'bg-purple-400/70'
                    }`}
                    style={{ left: `${Math.min(93, (i / Math.max(clips.length, 1)) * 90)}%` }}
                    title={clip.reason}
                  />
                ))}
              </div>
            </div>

            {/* Clips list */}
            <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
              {clips.length === 0 && !error && (
                <div className="text-center py-12 text-ink-muted text-sm">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-3 text-accent/40" />
                  Scanning for highlights…
                </div>
              )}
              {clips.map(clip => (
                <div
                  key={clip.id}
                  className="glass rounded-xl p-3.5 border border-border flex items-center gap-4 animate-slide-up"
                >
                  {/* Thumbnail */}
                  {clip.thumbnail_url ? (
                    <img
                      src={assetUrl(clip.thumbnail_url)}
                      alt={clip.reason}
                      className="w-16 h-9 rounded-lg object-cover flex-shrink-0 border border-border"
                    />
                  ) : (
                    <div className="w-16 h-9 rounded-lg bg-bg-elevated border border-border flex-shrink-0" />
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-mono text-sm text-accent-bright">{clip.time}</span>
                      <TypeBadge type={clip.type} />
                    </div>
                    <div className="text-xs text-ink-secondary truncate">{clip.reason}</div>
                  </div>

                  <ScoreRing score={clip.score} type={clip.type} />
                  <span className="text-xs font-mono text-ink-muted flex-shrink-0">{clip.duration}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ProcessingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg-base flex items-center justify-center"><div className="w-8 h-8 border-2 border-accent/30 border-t-accent-bright rounded-full animate-spin" /></div>}>
      <ProcessingContent />
    </Suspense>
  )
}
