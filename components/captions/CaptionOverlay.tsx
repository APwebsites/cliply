'use client'

import React, { useMemo } from 'react'
import { useCurrentFrame, useVideoConfig } from 'remotion'
import type { WordToken, CaptionStyle } from '@/app/lib/caption-types'
import { groupWords, secondsToFrame } from './utils'
import { CaptionGroup } from './CaptionGroup'

const PROFANITY = ['fuck', 'shit', 'ass', 'damn', 'bitch', 'crap', 'piss', 'cunt', 'bastard']

function applyProfanityFilter(words: WordToken[]): WordToken[] {
  return words.map(w => {
    const lower = w.word.toLowerCase().replace(/[^a-z]/g, '')
    return PROFANITY.includes(lower) ? { ...w, word: '****' } : w
  })
}

function applyEmojiReactions(words: WordToken[]): WordToken[] {
  const emojis = ['🔥', '⚡', '💥', '🎯', '✨']
  return words.map((w, i) => {
    // Add emoji after every 12th word (every ~4 groups)
    if ((i + 1) % 12 === 0) {
      return { ...w, word: w.word + ' ' + emojis[Math.floor(i / 12) % emojis.length] }
    }
    return w
  })
}

interface Props {
  words: WordToken[]
  captionStyle?: CaptionStyle
}

export function CaptionOverlay({ words, captionStyle }: Props) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const position = captionStyle?.position ?? 'bottom'

  const processedWords = useMemo(() => {
    let w = words
    if (captionStyle?.profanityFilter) w = applyProfanityFilter(w)
    if (captionStyle?.emojiReactions) w = applyEmojiReactions(w)
    return w
  }, [words, captionStyle?.profanityFilter, captionStyle?.emojiReactions])

  const groups = useMemo(() => groupWords(processedWords), [processedWords])

  const activeGroups = groups.filter(g => {
    const start = secondsToFrame(g.startTime, fps)
    const end = secondsToFrame(g.endTime, fps) + Math.ceil(fps * 0.4)
    return frame >= start && frame <= end
  })

  const bottomPos = position === 'middle' ? undefined : 60
  const topPos = position === 'middle' ? 0 : undefined
  const align: React.CSSProperties['alignItems'] = position === 'middle' ? 'center' : 'flex-end'

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: topPos,
        bottom: bottomPos,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        alignItems: align,
        pointerEvents: 'none',
        zIndex: 10,
      }}
    >
      {activeGroups.map((g, i) => (
        <CaptionGroup
          key={`${g.startTime}-${i}`}
          group={g}
          isActive={true}
          captionStyle={captionStyle}
        />
      ))}
    </div>
  )
}
