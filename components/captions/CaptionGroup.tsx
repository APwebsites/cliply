'use client'

import React from 'react'
import { useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion'
import type { CaptionGroup as CaptionGroupType, CaptionStyle } from '@/app/lib/caption-types'
import { secondsToFrame, getActiveWordIndex } from './utils'
import { CaptionWord } from './CaptionWord'

interface Props {
  group: CaptionGroupType
  isActive: boolean
  captionStyle?: CaptionStyle
}

function getGroupBackground(preset: CaptionStyle['preset']): React.CSSProperties {
  switch (preset) {
    case 'bold':
      return {
        background: 'rgba(0,0,0,0.72)',
        borderRadius: 16,
        padding: '10px 22px 12px 22px',
        backdropFilter: 'blur(4px)',
        border: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
      }
    case 'minimal':
      return {
        background: 'rgba(0,0,0,0.25)',
        borderRadius: 12,
        padding: '8px 16px 10px 16px',
        backdropFilter: 'blur(2px)',
      }
    case 'neon':
      return {
        background: 'rgba(0,0,0,0.15)',
        borderRadius: 12,
        padding: '10px 20px 12px 20px',
      }
    case 'shadow':
      return {
        background: 'none',
        padding: '10px 22px 12px 22px',
      }
    case 'outline':
      return {
        background: 'rgba(0,0,0,0.10)',
        borderRadius: 12,
        padding: '10px 20px 12px 20px',
      }
    default:
      return {}
  }
}

export function CaptionGroup({ group, isActive, captionStyle }: Props) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const preset = captionStyle?.preset ?? 'bold'

  const groupStartFrame = secondsToFrame(group.startTime, fps)

  const enterProgress = spring({
    frame: frame - groupStartFrame,
    fps,
    config: { damping: 16, stiffness: 160, mass: 0.9 },
    durationInFrames: 24,
  })

  const translateY = interpolate(enterProgress, [0, 1], [20, 0])
  const opacity = interpolate(enterProgress, [0, 1], [0, 1])
  const scale = interpolate(enterProgress, [0, 1], [0.92, 1])

  if (!isActive) return null

  const activeWordIdx = getActiveWordIndex(group, frame, fps)
  const bgStyle = getGroupBackground(preset)

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 0,
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        maxWidth: '85%',
        ...bgStyle,
      }}
    >
      {group.words.map((w, i) => (
        <CaptionWord
          key={i}
          word={w}
          isActive={i === activeWordIdx}
          groupStartFrame={groupStartFrame}
          indexInGroup={i}
          captionStyle={captionStyle}
        />
      ))}
    </div>
  )
}
