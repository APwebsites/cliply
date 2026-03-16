'use client'

import React, { useState, useCallback } from 'react'
import { RotateCcw, ChevronDown, ChevronUp, Clock, Filter, Smile } from 'lucide-react'
import type { CaptionStyle, CaptionPreset, WordToken } from '@/app/lib/caption-types'
import { DEFAULT_CAPTION_STYLE, CAPTION_PRESETS } from '@/app/lib/caption-types'

interface Props {
  captionStyle: CaptionStyle
  onChange: (style: CaptionStyle) => void
  words: WordToken[]
  onWordsChange: (words: WordToken[]) => void
}

// ── Preset cards ──────────────────────────────────────────────────────────────
const PRESET_PREVIEWS: Record<CaptionPreset, { bg: string; text: string; border: string }> = {
  bold:    { bg: 'rgba(0,0,0,0.72)', text: '#F5C518',             border: 'rgba(255,255,255,0.08)' },
  minimal: { bg: 'rgba(0,0,0,0.2)',  text: 'rgba(255,255,255,0.9)', border: 'rgba(255,255,255,0.04)' },
  neon:    { bg: 'transparent',      text: '#00fff7',              border: 'transparent' },
  shadow:  { bg: 'transparent',      text: '#ffffff',              border: 'transparent' },
  outline: { bg: 'transparent',      text: 'transparent',          border: 'transparent' },
}

function PresetCard({
  preset, label, accentColor, isActive, onClick,
}: {
  preset: CaptionPreset
  label: string
  accentColor: string
  isActive: boolean
  onClick: () => void
}) {
  const p = PRESET_PREVIEWS[preset]
  const displayColor = preset === 'neon' ? accentColor : preset === 'outline' ? 'transparent' : p.text

  return (
    <button
      onClick={onClick}
      className={`relative flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all ${
        isActive
          ? 'border-accent/60 bg-accent/10 shadow-[0_0_12px_rgba(196,121,58,0.2)]'
          : 'border-border hover:border-accent/30 bg-bg-elevated/50'
      }`}
    >
      {/* Mini preview */}
      <div
        className="w-full h-8 rounded-lg flex items-center justify-center overflow-hidden"
        style={{ background: 'rgba(0,0,0,0.6)' }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 900,
            fontFamily: '"Arial Black", Arial, sans-serif',
            background: p.bg,
            borderRadius: 4,
            padding: '1px 5px',
            border: `1px solid ${p.border}`,
            color: preset === 'outline' ? 'transparent' : preset === 'neon' ? accentColor : preset === 'bold' ? accentColor : 'rgba(255,255,255,0.9)',
            WebkitTextStroke: preset === 'outline' ? `1.5px ${accentColor}` : undefined,
            textShadow: preset === 'neon' ? `0 0 8px ${accentColor}` : preset === 'shadow' ? '2px 2px 0 rgba(0,0,0,0.9)' : undefined,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          WORD
        </span>
      </div>
      <span className={`text-[10px] font-medium ${isActive ? 'text-accent-bright' : 'text-ink-muted'}`}>
        {label}
      </span>
      {isActive && (
        <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-accent-bright" />
      )}
    </button>
  )
}

// ── Toggle switch ─────────────────────────────────────────────────────────────
function Toggle({ value, onChange, label, icon }: {
  value: boolean
  onChange: (v: boolean) => void
  label: string
  icon: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-2">
        <span className="text-ink-muted">{icon}</span>
        <span className="text-sm text-ink-secondary">{label}</span>
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`w-10 h-5 rounded-full border transition-all flex items-center flex-shrink-0 ${
          value ? 'bg-accent/40 border-accent/50 justify-end' : 'bg-bg-elevated border-border justify-start'
        }`}
      >
        <div className={`w-3.5 h-3.5 rounded-full m-0.5 transition-colors ${value ? 'bg-accent-bright' : 'bg-ink-muted'}`} />
      </button>
    </div>
  )
}

// ── Word timing editor ────────────────────────────────────────────────────────
function WordTimingEditor({ words, onChange }: { words: WordToken[]; onChange: (w: WordToken[]) => void }) {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null)
  const [collapsed, setCollapsed] = useState(true)

  const updateWord = useCallback((idx: number, field: 'start' | 'end', val: string) => {
    const num = parseFloat(val)
    if (isNaN(num)) return
    const next = words.map((w, i) => i === idx ? { ...w, [field]: Math.max(0, num) } : w)
    onChange(next)
  }, [words, onChange])

  if (!words.length) return null

  return (
    <div className="mt-4 pt-4 border-t border-border-subtle">
      <button
        onClick={() => setCollapsed(c => !c)}
        className="w-full flex items-center justify-between text-xs font-medium text-ink-secondary hover:text-ink-primary transition-colors mb-2"
      >
        <div className="flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-accent-bright" />
          Word Timing Editor
          <span className="text-ink-muted font-normal">({words.length} words)</span>
        </div>
        {collapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
      </button>

      {!collapsed && (
        <div className="max-h-52 overflow-y-auto pr-1 space-y-0.5 scrollbar-thin">
          {words.map((w, idx) => (
            <div key={idx}>
              <button
                onClick={() => setExpandedIdx(expandedIdx === idx ? null : idx)}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left transition-colors ${
                  expandedIdx === idx
                    ? 'bg-accent/10 border border-accent/20'
                    : 'hover:bg-bg-elevated border border-transparent'
                }`}
              >
                <span className="font-mono text-[10px] text-ink-muted w-8 flex-shrink-0">
                  {idx.toString().padStart(2, '0')}
                </span>
                <span className="text-xs text-ink-primary flex-1 truncate">{w.word}</span>
                <span className="font-mono text-[10px] text-ink-muted flex-shrink-0">
                  {w.start.toFixed(2)}s
                </span>
              </button>

              {expandedIdx === idx && (
                <div className="mx-2 mb-1 p-2 bg-bg-elevated rounded-lg border border-border-subtle">
                  <div className="grid grid-cols-2 gap-2">
                    {(['start', 'end'] as const).map(field => (
                      <label key={field} className="block">
                        <span className="text-[10px] text-ink-muted uppercase tracking-wider block mb-1">
                          {field}
                        </span>
                        <input
                          type="number"
                          step="0.05"
                          min="0"
                          defaultValue={w[field].toFixed(2)}
                          onBlur={e => updateWord(idx, field, e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') updateWord(idx, field, (e.target as HTMLInputElement).value)
                          }}
                          className="w-full bg-bg-base border border-border rounded px-2 py-1 text-xs font-mono text-ink-primary focus:outline-none focus:border-accent/50"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Main panel ────────────────────────────────────────────────────────────────
export function CaptionEditorPanel({ captionStyle, onChange, words, onWordsChange }: Props) {
  const update = <K extends keyof CaptionStyle>(key: K, val: CaptionStyle[K]) => {
    onChange({ ...captionStyle, [key]: val })
  }

  return (
    <div className="glass rounded-2xl border border-border p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-display font-600 text-sm text-ink-primary flex items-center gap-2">
          <span className="w-5 h-5 rounded-md bg-gradient-to-br from-accent-bright to-accent flex items-center justify-center text-[10px]">✦</span>
          Caption Style
        </h3>
        <button
          onClick={() => {
            onChange(DEFAULT_CAPTION_STYLE)
            onWordsChange(words) // reset any timing changes
          }}
          className="flex items-center gap-1 text-xs text-ink-muted hover:text-ink-secondary transition-colors px-2 py-1 rounded-lg hover:bg-bg-elevated"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Style preset grid */}
      <div className="mb-4">
        <label className="text-[10px] text-ink-muted uppercase tracking-wider block mb-2">Preset</label>
        <div className="grid grid-cols-5 gap-1.5">
          {(Object.entries(CAPTION_PRESETS) as [CaptionPreset, { label: string }][]).map(([preset, { label }]) => (
            <PresetCard
              key={preset}
              preset={preset}
              label={label}
              accentColor={captionStyle.accentColor}
              isActive={captionStyle.preset === preset}
              onClick={() => update('preset', preset)}
            />
          ))}
        </div>
      </div>

      {/* Accent Color */}
      <div className="mb-4">
        <label className="text-[10px] text-ink-muted uppercase tracking-wider block mb-2">Accent Color</label>
        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              type="color"
              value={captionStyle.accentColor}
              onChange={e => update('accentColor', e.target.value)}
              className="w-8 h-8 rounded-lg cursor-pointer border border-border bg-transparent p-0.5"
              style={{ appearance: 'none' }}
            />
          </div>
          <input
            type="text"
            value={captionStyle.accentColor.toUpperCase()}
            onChange={e => {
              const v = e.target.value
              if (/^#[0-9A-Fa-f]{6}$/.test(v)) update('accentColor', v)
            }}
            className="flex-1 bg-bg-elevated border border-border rounded-lg px-3 py-1.5 text-xs font-mono text-ink-primary focus:outline-none focus:border-accent/50"
            placeholder="#F5C518"
          />
          {/* Quick swatches */}
          <div className="flex gap-1">
            {['#F5C518', '#FF5F5F', '#5FF5C5', '#A07FF5', '#FFFFFF'].map(c => (
              <button
                key={c}
                onClick={() => update('accentColor', c)}
                className={`w-5 h-5 rounded-full border-2 transition-all ${
                  captionStyle.accentColor === c ? 'border-white scale-110' : 'border-transparent hover:border-white/40'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Font size */}
      <div className="mb-4">
        <label className="text-[10px] text-ink-muted uppercase tracking-wider block mb-2">
          Font Size
          <span className="ml-2 text-ink-secondary normal-case font-mono">{captionStyle.fontSize}px</span>
        </label>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-ink-muted font-mono w-8">32</span>
          <input
            type="range"
            min={32}
            max={96}
            step={2}
            value={captionStyle.fontSize}
            onChange={e => update('fontSize', parseInt(e.target.value))}
            className="flex-1 h-1 rounded-full appearance-none bg-border cursor-pointer"
            style={{
              background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${
                ((captionStyle.fontSize - 32) / (96 - 32)) * 100
              }%, rgba(255,255,255,0.1) ${((captionStyle.fontSize - 32) / (96 - 32)) * 100}%, rgba(255,255,255,0.1) 100%)`,
            }}
          />
          <span className="text-[10px] text-ink-muted font-mono w-8 text-right">96</span>
        </div>
      </div>

      {/* Position toggle */}
      <div className="mb-4">
        <label className="text-[10px] text-ink-muted uppercase tracking-wider block mb-2">Position</label>
        <div className="grid grid-cols-2 gap-1.5">
          {(['bottom', 'middle'] as const).map(pos => (
            <button
              key={pos}
              onClick={() => update('position', pos)}
              className={`py-2 rounded-xl text-xs font-medium capitalize transition-all border ${
                captionStyle.position === pos
                  ? 'bg-accent/20 border-accent/40 text-accent-bright'
                  : 'border-border text-ink-muted hover:border-accent/20'
              }`}
            >
              {pos === 'bottom' ? '↓ Bottom' : '↔ Middle'}
            </button>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="border-t border-border-subtle pt-1">
        <Toggle
          value={captionStyle.profanityFilter}
          onChange={v => update('profanityFilter', v)}
          label="Profanity Filter"
          icon={<Filter className="w-3.5 h-3.5" />}
        />
        <Toggle
          value={captionStyle.emojiReactions}
          onChange={v => update('emojiReactions', v)}
          label="Emoji Reactions"
          icon={<Smile className="w-3.5 h-3.5" />}
        />
      </div>

      {/* Word timing editor */}
      <WordTimingEditor words={words} onChange={onWordsChange} />
    </div>
  )
}
