'use client'

import React, { useMemo } from 'react'
import { Player } from '@remotion/player'
import type { WordToken, CaptionStyle } from '@/app/lib/caption-types'
import { DEFAULT_CAPTION_STYLE } from '@/app/lib/caption-types'
import { ClipComposition } from './ClipComposition'

interface Props {
  src: string
  words?: WordToken[]
  durationSeconds?: number
  captionStyle?: CaptionStyle
  className?: string
}

export function CaptionPlayer({ src, words, durationSeconds = 60, captionStyle, className }: Props) {
  const fps = 30
  const hasWords = words && words.length > 0
  const style = captionStyle ?? DEFAULT_CAPTION_STYLE

  const durationInFrames = useMemo(() => {
    if (hasWords && words) {
      const lastEnd = words[words.length - 1].end
      return Math.ceil((lastEnd + 1) * fps)
    }
    return Math.ceil(durationSeconds * fps)
  }, [words, durationSeconds, fps, hasWords])

  if (!hasWords) {
    return (
      <video
        src={src}
        controls
        className={className}
        style={{ width: '100%', borderRadius: 12, background: '#000' }}
      />
    )
  }

  return (
    <div className={className} style={{ width: '100%', borderRadius: 12, overflow: 'hidden' }}>
      <Player
        component={ClipComposition}
        inputProps={{ src, words: words ?? [], fps, captionStyle: style }}
        durationInFrames={durationInFrames}
        compositionWidth={1280}
        compositionHeight={720}
        fps={fps}
        style={{ width: '100%' }}
        controls
        clickToPlay
        loop={false}
      />
    </div>
  )
}
