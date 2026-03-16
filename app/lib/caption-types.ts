export interface WordToken {
  word: string
  start: number   // seconds from clip start
  end: number     // seconds from clip start
}

export interface CaptionGroup {
  words: WordToken[]
  startTime: number
  endTime: number
}

export type CaptionPreset = 'bold' | 'minimal' | 'neon' | 'shadow' | 'outline'

export interface CaptionStyle {
  preset: CaptionPreset
  accentColor: string   // hex
  fontSize: number      // 32–96
  position: 'bottom' | 'middle'
  profanityFilter: boolean
  emojiReactions: boolean
}

export const DEFAULT_CAPTION_STYLE: CaptionStyle = {
  preset: 'bold',
  accentColor: '#F5C518',
  fontSize: 52,
  position: 'bottom',
  profanityFilter: false,
  emojiReactions: false,
}

export const CAPTION_PRESETS: Record<CaptionPreset, { label: string; description: string }> = {
  bold:    { label: 'Bold',    description: 'Dark pill · uppercase · amber highlight' },
  minimal: { label: 'Minimal', description: 'No background · subtle shadow' },
  neon:    { label: 'Neon',    description: 'Glowing text · no background' },
  shadow:  { label: 'Shadow',  description: 'Heavy drop shadow · bold' },
  outline: { label: 'Outline', description: 'Stroke effect · filled on active' },
}

export interface CaptionCompositionProps {
  src: string
  words: WordToken[]
  fps?: number
  captionStyle?: CaptionStyle
}
