export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export type ClipType = 'audio' | 'keyword' | 'scene'

export interface WordToken {
  word: string
  start: number
  end: number
}

export interface Clip {
  id: string
  timestamp: number
  time: string
  duration: string
  reason: string
  score: number
  type: ClipType
  url: string | null
  thumbnail_url: string | null
  words?: WordToken[]
}

export interface Job {
  id: string
  status: 'queued' | 'downloading' | 'analyzing' | 'transcribing' | 'detecting' | 'clipping' | 'complete' | 'error'
  progress: number
  current_step: string
  steps_completed: string[]
  clips: Clip[]
  reel_url: string | null
  error: string | null
  source: string
}

export async function submitVideo(
  formData: FormData
): Promise<{ job_id: string }> {
  const res = await fetch(`${API_URL}/api/process`, {
    method: 'POST',
    body: formData,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `Server error ${res.status}`)
  }
  return res.json()
}

export async function getJob(jobId: string): Promise<Job> {
  const res = await fetch(`${API_URL}/api/jobs/${jobId}`)
  if (!res.ok) throw new Error('Job not found')
  return res.json()
}

export async function createCheckout(
  successUrl: string,
  cancelUrl: string
): Promise<{ url: string }> {
  const res = await fetch(`${API_URL}/api/billing/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ success_url: successUrl, cancel_url: cancelUrl }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Stripe error' }))
    throw new Error(err.detail || 'Stripe checkout failed')
  }
  return res.json()
}

export async function getBillingConfig(): Promise<{
  stripe_configured: boolean
  pro_price_id: string | null
}> {
  const res = await fetch(`${API_URL}/api/billing/config`)
  if (!res.ok) return { stripe_configured: false, pro_price_id: null }
  return res.json()
}

/** Absolute URL for a backend-relative path like /clips/abc/clip_000.mp4 */
export function assetUrl(path: string | null): string {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${API_URL}${path}`
}
