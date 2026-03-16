'use client'

import dynamic from 'next/dynamic'

export const CaptionPlayerDynamic = dynamic(
  () => import('./CaptionPlayer').then((m) => m.CaptionPlayer),
  { ssr: false, loading: () => <div style={{ width: '100%', aspectRatio: '16/9', background: '#0a0a0f', borderRadius: 12 }} /> }
)
