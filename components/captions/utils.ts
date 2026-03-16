import type { WordToken, CaptionGroup } from '@/app/lib/caption-types'

const WORDS_PER_GROUP = 3

/** Split flat word array into timed groups of N words */
export function groupWords(words: WordToken[], size = WORDS_PER_GROUP): CaptionGroup[] {
  if (!words?.length) return []
  const groups: CaptionGroup[] = []
  for (let i = 0; i < words.length; i += size) {
    const chunk = words.slice(i, i + size)
    groups.push({
      words: chunk,
      startTime: chunk[0].start,
      endTime: chunk[chunk.length - 1].end,
    })
  }
  return groups
}

export function secondsToFrame(seconds: number, fps: number): number {
  return Math.floor(seconds * fps)
}

/**
 * Returns the index of the group that should be visible at the given frame,
 * or -1 if no group is active.
 */
export function getActiveGroupIndex(groups: CaptionGroup[], frame: number, fps: number): number {
  for (let i = 0; i < groups.length; i++) {
    const start = secondsToFrame(groups[i].startTime, fps)
    const end = secondsToFrame(groups[i].endTime, fps) + fps * 0.25 // 0.25s linger
    if (frame >= start && frame <= end) return i
  }
  return -1
}

/**
 * Returns the index of the word within its group that is currently spoken.
 */
export function getActiveWordIndex(group: CaptionGroup, frame: number, fps: number): number {
  let active = 0
  for (let i = 0; i < group.words.length; i++) {
    if (frame >= secondsToFrame(group.words[i].start, fps)) active = i
  }
  return active
}
