'use client'

import React from 'react'
import { useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion'
import type { WordToken, CaptionStyle, CaptionPreset } from '@/app/lib/caption-types'
import { secondsToFrame } from './utils'

interface Props {
  word: WordToken
  isActive: boolean
  groupStartFrame: number
  indexInGroup: number
  captionStyle?: CaptionStyle
}

function getWordStyle(
  preset: CaptionPreset,
  isActive: boolean,
  accentColor: string,
  fontSize: number,
  opacity: number,
  translateY: number,
  scale: number,
): React.CSSProperties {
  const base: React.CSSProperties = {
    display: 'inline-block',
    opacity,
    transform: `translateY(${translateY}px) scale(${scale})`,
    marginRight: '0.18em',
    lineHeight: 1.1,
    letterSpacing: '0.04em',
    fontSize,
  }

  switch (preset) {
    case 'bold':
      return {
        ...base,
        fontWeight: 900,
        fontFamily: '"Arial Black", "Arial Bold", Arial, sans-serif',
        textTransform: 'uppercase',
        color: isActive ? accentColor : '#FFFFFF',
        textShadow: isActive
          ? `0 0 20px ${accentColor}80, 0 2px 8px rgba(0,0,0,0.9)`
          : '0 2px 8px rgba(0,0,0,0.9), 0 1px 3px rgba(0,0,0,0.9)',
      }

    case 'minimal':
      return {
        ...base,
        fontWeight: 700,
        fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
        color: isActive ? accentColor : 'rgba(255,255,255,0.92)',
        textShadow: '0 1px 4px rgba(0,0,0,0.8)',
        letterSpacing: '0.02em',
        transform: `translateY(${translateY}px) scale(${isActive ? 1.04 : 1})`,
      }

    case 'neon':
      return {
        ...base,
        fontWeight: 900,
        fontFamily: '"Arial Black", Arial, sans-serif',
        textTransform: 'uppercase',
        color: isActive ? accentColor : '#FFFFFF',
        textShadow: isActive
          ? `0 0 10px ${accentColor}, 0 0 30px ${accentColor}80, 0 0 60px ${accentColor}40`
          : `0 0 8px rgba(255,255,255,0.3), 0 2px 4px rgba(0,0,0,0.8)`,
      }

    case 'shadow':
      return {
        ...base,
        fontWeight: 900,
        fontFamily: '"Arial Black", Arial, sans-serif',
        textTransform: 'uppercase',
        color: isActive ? accentColor : '#FFFFFF',
        textShadow: `
          3px 3px 0 rgba(0,0,0,0.9),
          -1px -1px 0 rgba(0,0,0,0.9),
          1px -1px 0 rgba(0,0,0,0.9),
          -1px 1px 0 rgba(0,0,0,0.9),
          0 8px 24px rgba(0,0,0,0.8)
        `,
      }

    case 'outline':
      return {
        ...base,
        fontWeight: 900,
        fontFamily: '"Arial Black", Arial, sans-serif',
        textTransform: 'uppercase',
        color: isActive ? accentColor : 'transparent',
        WebkitTextStroke: isActive ? '0px' : `2px ${accentColor}`,
        textShadow: isActive ? `0 0 15px ${accentColor}60` : 'none',
      }

    default:
      return base
  }
}

export function CaptionWord({ word, isActive, groupStartFrame, indexInGroup, captionStyle }: Props) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const preset = captionStyle?.preset ?? 'bold'
  const accentColor = captionStyle?.accentColor ?? '#F5C518'
  const fontSize = captionStyle?.fontSize ?? 52

  const entranceFrame = groupStartFrame + indexInGroup * 2
  const entranceProgress = spring({
    frame: frame - entranceFrame,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.8 },
    durationInFrames: 20,
  })

  const translateY = interpolate(entranceProgress, [0, 1], [12, 0])
  const opacity = interpolate(entranceProgress, [0, 1], [0, 1])

  const wordStartFrame = secondsToFrame(word.start, fps)
  const highlightProgress = spring({
    frame: frame - wordStartFrame,
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.6 },
    durationInFrames: 12,
  })

  const scale = isActive
    ? interpolate(highlightProgress, [0, 1], [0.94, 1.06])
    : 1

  const style = getWordStyle(preset, isActive, accentColor, fontSize, opacity, translateY, scale)

  return (
    <span style={style}>
      {word.word.trim()}
    </span>
  )
}
