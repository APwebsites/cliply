'use client'

import React from 'react'
import { AbsoluteFill, Video } from 'remotion'
import type { CaptionCompositionProps } from '@/app/lib/caption-types'
import { CaptionOverlay } from './CaptionOverlay'

export function ClipComposition({ src, words, captionStyle }: CaptionCompositionProps) {
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Video
        src={src}
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
      />
      {words && words.length > 0 && (
        <AbsoluteFill>
          <CaptionOverlay words={words} captionStyle={captionStyle} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  )
}
