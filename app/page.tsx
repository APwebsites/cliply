'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Zap, Mic, Film, Download, ChevronRight, Check, Star,
  Play, BarChart2, Scissors, ArrowRight, Clock, Infinity,
  Shield, Sparkles, Youtube, Twitch, Upload, Menu, X
} from 'lucide-react'

const NAV_LINKS = ['Features', 'How it works', 'Pricing']

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="glass rounded-2xl px-6 py-3 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-bright to-accent flex items-center justify-center">
              <Scissors className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-700 text-xl text-ink-primary tracking-tight">
              Clip<span className="text-accent-bright">ly</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(link => (
              <a
                key={link}
                href={`#${link.toLowerCase().replace(' ', '-')}`}
                className="text-sm text-ink-secondary hover:text-ink-primary transition-colors duration-200"
              >
                {link}
              </a>
            ))}
          </div>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-sm text-ink-secondary hover:text-ink-primary transition-colors px-4 py-2"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="btn-primary text-sm font-medium text-white px-5 py-2.5 rounded-xl"
            >
              Start free
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden text-ink-secondary hover:text-ink-primary"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden glass rounded-2xl mt-2 px-6 py-4 flex flex-col gap-4">
            {NAV_LINKS.map(link => (
              <a
                key={link}
                href={`#${link.toLowerCase().replace(' ', '-')}`}
                className="text-sm text-ink-secondary hover:text-ink-primary transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                {link}
              </a>
            ))}
            <div className="border-t border-border-subtle pt-4 flex flex-col gap-2">
              <Link href="/dashboard" className="text-sm text-ink-secondary text-center py-2">Sign in</Link>
              <Link href="/dashboard" className="btn-primary text-sm font-medium text-white px-5 py-3 rounded-xl text-center">
                Start free
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

function WaveformVisual({ active = true, bars = 28, height = 48 }: { active?: boolean; bars?: number; height?: number }) {
  const delays = Array.from({ length: bars }, (_, i) => i * (1.1 / bars))
  const heights = Array.from({ length: bars }, (_, i) => {
    const center = bars / 2
    const dist = Math.abs(i - center) / center
    return 0.25 + (1 - dist) * 0.75 * (0.5 + 0.5 * Math.sin(i * 0.8))
  })

  return (
    <div className="flex items-center gap-[3px]" style={{ height: `${height}px` }}>
      {heights.map((h, i) => (
        <div
          key={i}
          className="waveform-bar flex-shrink-0"
          style={{
            height: `${h * 100}%`,
            opacity: active ? 0.7 + h * 0.3 : 0.2 + h * 0.2,
            animation: active ? `wave 1.1s ease-in-out infinite ${delays[i].toFixed(2)}s` : 'none',
          }}
        />
      ))}
    </div>
  )
}

function HeroVideoMock() {
  return (
    <div className="relative w-full max-w-2xl mx-auto">
      {/* Glow backdrop */}
      <div className="absolute inset-0 bg-accent/10 rounded-3xl blur-3xl scale-110" />

      {/* Main card */}
      <div className="relative glass rounded-2xl overflow-hidden border border-border">
        {/* Video header bar */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border-subtle">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-hot/70" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
          </div>
          <div className="flex-1 mx-4 h-5 bg-bg-elevated rounded-md flex items-center px-2">
            <span className="text-xs text-ink-muted font-mono">championship_finals_2h47m.mp4</span>
          </div>
          <span className="text-xs text-ink-muted font-mono">2:47:13</span>
        </div>

        {/* Video preview */}
        <div className="relative bg-gradient-to-br from-bg-elevated to-bg-base aspect-video flex items-center justify-center overflow-hidden">
          {/* Scan line effect */}
          <div className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent animate-scan-line" />

          {/* Mock video content */}
          <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-10">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="border border-accent/20" />
            ))}
          </div>

          {/* Center play area */}
          <div className="relative z-10 flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center animate-pulse-glow">
              <Play className="w-6 h-6 text-accent-bright ml-0.5" fill="currentColor" />
            </div>
            <span className="text-xs text-ink-muted font-mono">Analyzing footage...</span>
          </div>

          {/* Highlight markers on timeline */}
          <div className="absolute bottom-0 left-0 right-0 h-8 bg-bg-base/80 flex items-center px-3 gap-1">
            <div className="flex-1 h-1.5 bg-bg-elevated rounded-full relative overflow-visible">
              {/* Timeline fills */}
              <div className="absolute inset-y-0 left-0 w-full bg-bg-elevated rounded-full" />
              {/* Highlight spans */}
              {[
                { left: '12%', width: '8%', hot: true },
                { left: '31%', width: '5%', hot: false },
                { left: '54%', width: '11%', hot: true },
                { left: '72%', width: '6%', hot: false },
                { left: '88%', width: '7%', hot: true },
              ].map((seg, i) => (
                <div
                  key={i}
                  className={`absolute top-0 h-full rounded-full ${seg.hot ? 'bg-accent-bright' : 'bg-cool/70'}`}
                  style={{ left: seg.left, width: seg.width }}
                />
              ))}
              {/* Playhead */}
              <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-accent-bright shadow-lg" style={{ left: '48%' }} />
            </div>
          </div>
        </div>

        {/* Analysis panel */}
        <div className="p-4 border-t border-border-subtle">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-ink-secondary font-display">DETECTED HIGHLIGHTS</span>
            <span className="text-xs text-accent-bright font-mono">5 clips found</span>
          </div>
          <div className="flex gap-2">
            {[
              { time: '0:18:42', label: 'Volume spike', type: 'hot' },
              { time: '0:54:11', label: 'Keyword match', type: 'cool' },
              { time: '1:22:07', label: 'Volume spike', type: 'hot' },
            ].map((clip, i) => (
              <div key={i} className="flex-1 bg-bg-elevated rounded-lg p-2.5 border border-border-subtle">
                <div className={`text-xs font-mono mb-1 ${clip.type === 'hot' ? 'text-accent-bright' : 'text-cool'}`}>
                  {clip.time}
                </div>
                <div className="text-[10px] text-ink-muted">{clip.label}</div>
              </div>
            ))}
            <div className="w-10 bg-bg-elevated rounded-lg border border-border-subtle flex items-center justify-center text-ink-muted text-xs">
              +2
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <WaveformVisual bars={32} height={24} active={true} />
            <button className="btn-primary text-xs text-white px-4 py-2 rounded-lg font-medium flex items-center gap-1.5">
              Generate Reel <Sparkles className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const FEATURES = [
  {
    icon: BarChart2,
    title: 'Audio Intelligence',
    desc: 'Detects volume spikes, crowd reactions, and sound events that mark peak moments in your footage.',
    color: 'text-accent-bright',
    bg: 'bg-accent/10',
    border: 'border-accent/20',
  },
  {
    icon: Mic,
    title: 'Whisper Transcription',
    desc: 'Auto-transcribes every word with OpenAI Whisper. Catches hype phrases like "insane", "let\'s go", and "clip it".',
    color: 'text-cool',
    bg: 'bg-cool/10',
    border: 'border-cool/20',
  },
  {
    icon: Scissors,
    title: 'Smart Stitching',
    desc: 'FFmpeg cuts and concatenates your top clips into one polished reel — frame-perfectly, every time.',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
  },
  {
    icon: Film,
    title: 'Scene Detection',
    desc: 'Identifies natural breaks and silence gaps to find clean cut-points and avoid awkward mid-sentence splits.',
    color: 'text-pink-400',
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/20',
  },
  {
    icon: Youtube,
    title: 'YouTube & Twitch VODs',
    desc: 'Paste a link instead of uploading. Cliply fetches and analyzes live VODs and YouTube videos directly.',
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
  },
  {
    icon: Download,
    title: 'Instant Export',
    desc: 'Download your reel in 1080p MP4. No watermarks on Pro. Share directly or drop into your edit.',
    color: 'text-green-400',
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
  },
]

const STEPS = [
  {
    num: '01',
    title: 'Upload or paste a link',
    desc: 'Drop an MP4 or MOV file, or paste a YouTube/Twitch VOD URL. We handle the rest.',
    icon: Upload,
  },
  {
    num: '02',
    title: 'AI analyzes your footage',
    desc: 'Audio spikes, keyword detection via Whisper, and scene breaks are all scanned in real-time.',
    icon: Sparkles,
  },
  {
    num: '03',
    title: 'Download your reel',
    desc: 'Preview clips, reorder or trim if you want, then export a polished highlight reel in seconds.',
    icon: Download,
  },
]

const PRICING_FEATURES_FREE = [
  '1 export per month',
  'Videos up to 10 minutes',
  'Auto highlight detection',
  '720p export quality',
  'Watermark on exports',
]

const PRICING_FEATURES_PRO = [
  'Unlimited exports',
  'Videos up to 4 hours',
  'Auto highlight detection',
  '1080p export quality',
  'No watermark',
  'Custom clip length settings',
  'Priority processing',
  'Email support',
]

const TESTIMONIALS = [
  {
    name: 'Jordan K.',
    handle: '@jordanstreams',
    avatar: 'JK',
    text: 'I used to spend 3 hours making highlight reels. Cliply does it in 4 minutes. My engagement is up 60%.',
    platform: 'Twitch Partner',
  },
  {
    name: 'Mia Chen',
    handle: '@mia.creates',
    avatar: 'MC',
    text: 'The keyword detection is scary good. It found every "LET\'S GO" in my 2-hour stream automatically.',
    platform: 'YouTube Creator',
  },
  {
    name: 'Rafa Osei',
    handle: '@rafaplays',
    avatar: 'RO',
    text: 'Pro tier is a no-brainer. Pays for itself the first week just in time saved. Nothing else comes close.',
    platform: 'Content Creator',
  },
]

export default function LandingPage() {
  const [urlInput, setUrlInput] = useState('')

  return (
    <main className="min-h-screen bg-bg-base overflow-hidden">
      <Navbar />

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-32 pb-20 px-6">
        {/* Background orbs */}
        <div className="glow-orb w-[600px] h-[600px] bg-accent/15 -top-32 -left-48" />
        <div className="glow-orb w-[400px] h-[400px] bg-cool/8 top-1/3 -right-32" />
        <div className="glow-orb w-[300px] h-[300px] bg-hot/6 bottom-0 left-1/4" />

        {/* Grid bg */}
        <div className="absolute inset-0 grid-bg opacity-100" />

        {/* Badge */}
        <div className="stagger relative z-10 flex flex-col items-center text-center max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-8 border border-accent/20">
            <Sparkles className="w-3.5 h-3.5 text-accent-bright" />
            <span className="text-xs text-ink-secondary font-medium">AI-powered highlight detection</span>
            <span className="text-xs text-accent-bright font-mono bg-accent/15 px-2 py-0.5 rounded-full">New</span>
          </div>

          {/* Headline */}
          <h1 className="font-display font-800 text-6xl md:text-7xl lg:text-8xl leading-[0.95] tracking-tight mb-6">
            <span className="gradient-text">Turn hours</span>
            <br />
            <span className="text-ink-primary">of footage into</span>
            <br />
            <span className="gradient-text-hot">moments</span>
            <span className="text-ink-primary"> that</span>
            <br />
            <span className="text-ink-primary">matter.</span>
          </h1>

          <p className="text-lg md:text-xl text-ink-secondary max-w-2xl leading-relaxed mb-10">
            Cliply analyzes your streams, recordings, and VODs — then automatically cuts the best moments into a single, share-ready highlight reel. Upload once. Export in minutes.
          </p>

          {/* URL input */}
          <div className="w-full max-w-xl flex gap-3 mb-6">
            <div className="flex-1 glass rounded-xl border border-border flex items-center gap-3 px-4 focus-within:border-accent/50 transition-colors">
              <Youtube className="w-4 h-4 text-ink-muted flex-shrink-0" />
              <input
                type="text"
                value={urlInput}
                onChange={e => setUrlInput(e.target.value)}
                placeholder="Paste YouTube or Twitch URL..."
                className="flex-1 bg-transparent text-sm text-ink-primary placeholder:text-ink-muted outline-none py-3.5 font-mono"
              />
            </div>
            <Link
              href="/dashboard"
              className="btn-primary text-sm font-medium text-white px-6 py-3.5 rounded-xl whitespace-nowrap flex items-center gap-2"
            >
              Analyze <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex items-center gap-6 text-xs text-ink-muted mb-16">
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-green-400" /> Free to start
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-green-400" /> No credit card required
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-green-400" /> 1 free export/month
            </span>
          </div>
        </div>

        {/* Hero product visual */}
        <div className="relative z-10 w-full max-w-3xl mx-auto animate-float">
          <HeroVideoMock />
        </div>

        {/* Platform badges */}
        <div className="relative z-10 flex items-center gap-4 mt-12 flex-wrap justify-center">
          <span className="text-xs text-ink-muted">Works with</span>
          {[
            { icon: Youtube, label: 'YouTube' },
            { icon: Twitch, label: 'Twitch' },
            { icon: Upload, label: 'Local files' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-1.5 glass rounded-full px-3 py-1.5 border border-border-subtle">
              <Icon className="w-3.5 h-3.5 text-ink-muted" />
              <span className="text-xs text-ink-secondary">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── SOCIAL PROOF ── */}
      <section className="py-12 border-y border-border-subtle">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap items-center justify-center gap-12 opacity-60">
            {['12,000+ creators', '3.2M clips generated', '98% time saved', '4.9★ average rating'].map(stat => (
              <div key={stat} className="text-center">
                <span className="font-display text-lg font-600 text-ink-secondary">{stat}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-28 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 text-xs text-accent-bright font-mono uppercase tracking-widest mb-4">
              <Zap className="w-3.5 h-3.5" /> Features
            </div>
            <h2 className="font-display font-800 text-4xl md:text-5xl text-ink-primary mb-4">
              Everything you need to clip smarter
            </h2>
            <p className="text-ink-secondary max-w-xl mx-auto">
              Three detection methods. Zero manual scrubbing. One killer reel.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
            {FEATURES.map(({ icon: Icon, title, desc, color, bg, border }) => (
              <div key={title} className={`glass glass-hover rounded-2xl p-6 border ${border}`}>
                <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-4 border ${border}`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <h3 className="font-display font-600 text-lg text-ink-primary mb-2">{title}</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-28 px-6 relative">
        <div className="glow-orb w-[500px] h-[300px] bg-accent/8 top-0 left-1/4" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 text-xs text-cool font-mono uppercase tracking-widest mb-4">
              <Film className="w-3.5 h-3.5" /> Process
            </div>
            <h2 className="font-display font-800 text-4xl md:text-5xl text-ink-primary mb-4">
              Three steps. Done.
            </h2>
            <p className="text-ink-secondary max-w-xl mx-auto">
              From raw footage to polished reel in minutes, not hours.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connector lines */}
            <div className="hidden md:block absolute top-10 left-1/3 right-1/3 h-px bg-gradient-to-r from-accent/40 via-accent/60 to-accent/40" />

            {STEPS.map(({ num, title, desc, icon: Icon }, i) => (
              <div key={num} className="relative flex flex-col items-start gap-4">
                {/* Step number */}
                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl bg-bg-elevated border border-border flex items-center justify-center">
                    <Icon className="w-6 h-6 text-accent-bright" />
                  </div>
                  <span className="absolute -top-2 -right-2 text-[10px] font-mono text-accent-bright bg-accent/20 border border-accent/30 rounded-full w-5 h-5 flex items-center justify-center font-700">
                    {i + 1}
                  </span>
                </div>
                <div>
                  <div className="font-mono text-xs text-ink-muted mb-1">{num}</div>
                  <h3 className="font-display font-600 text-xl text-ink-primary mb-2">{title}</h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-4">
            {TESTIMONIALS.map(({ name, handle, avatar, text, platform }) => (
              <div key={name} className="glass glass-hover rounded-2xl p-6 border border-border">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 text-yellow-400" fill="currentColor" />
                  ))}
                </div>
                <p className="text-sm text-ink-secondary leading-relaxed mb-5">"{text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent to-accent-bright flex items-center justify-center text-xs font-bold text-white">
                    {avatar}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-ink-primary">{name}</div>
                    <div className="text-xs text-ink-muted">{handle} · {platform}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" className="py-28 px-6 relative">
        <div className="glow-orb w-[600px] h-[400px] bg-accent/8 -top-20 right-0" />
        <div className="max-w-5xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 text-xs text-accent-bright font-mono uppercase tracking-widest mb-4">
              <Shield className="w-3.5 h-3.5" /> Pricing
            </div>
            <h2 className="font-display font-800 text-4xl md:text-5xl text-ink-primary mb-4">
              Simple, honest pricing
            </h2>
            <p className="text-ink-secondary">Start free. Upgrade when you're hooked.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Free */}
            <div className="glass rounded-2xl p-8 border border-border flex flex-col">
              <div className="mb-6">
                <div className="text-xs font-mono text-ink-muted uppercase tracking-widest mb-3">Free</div>
                <div className="flex items-end gap-2 mb-2">
                  <span className="font-display text-5xl font-800 text-ink-primary">$0</span>
                  <span className="text-ink-muted text-sm pb-2">/month</span>
                </div>
                <p className="text-sm text-ink-secondary">Perfect for trying it out and occasional creators.</p>
              </div>
              <ul className="space-y-3 flex-1 mb-8">
                {PRICING_FEATURES_FREE.map(f => (
                  <li key={f} className="flex items-center gap-3 text-sm text-ink-secondary">
                    <div className="w-4 h-4 rounded-full bg-bg-elevated border border-border flex items-center justify-center flex-shrink-0">
                      <Check className="w-2.5 h-2.5 text-ink-muted" />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/dashboard"
                className="w-full text-center py-3.5 rounded-xl border border-border text-sm font-medium text-ink-secondary hover:text-ink-primary hover:border-accent/30 transition-all duration-200"
              >
                Get started free
              </Link>
            </div>

            {/* Pro */}
            <div className="relative rounded-2xl p-[1px] bg-gradient-to-br from-accent-bright via-accent to-purple-700 overflow-hidden animate-pulse-glow">
              <div className="bg-bg-surface rounded-2xl p-8 h-full flex flex-col">
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="text-xs font-mono text-accent-bright uppercase tracking-widest">Pro</div>
                    <span className="text-[10px] font-medium bg-accent/20 text-accent-bright border border-accent/30 rounded-full px-2 py-0.5">
                      Most popular
                    </span>
                  </div>
                  <div className="flex items-end gap-2 mb-2">
                    <span className="font-display text-5xl font-800 gradient-text">$9</span>
                    <span className="text-ink-muted text-sm pb-2">/month</span>
                  </div>
                  <p className="text-sm text-ink-secondary">For serious creators who clip on the daily.</p>
                </div>
                <ul className="space-y-3 flex-1 mb-8">
                  {PRICING_FEATURES_PRO.map(f => (
                    <li key={f} className="flex items-center gap-3 text-sm text-ink-secondary">
                      <div className="w-4 h-4 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center flex-shrink-0">
                        <Check className="w-2.5 h-2.5 text-accent-bright" />
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/dashboard"
                  className="btn-primary w-full text-center py-3.5 rounded-xl text-sm font-medium text-white flex items-center justify-center gap-2"
                >
                  Start Pro free for 7 days <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* FAQ note */}
          <p className="text-center text-xs text-ink-muted mt-8">
            Cancel anytime. No questions asked. Monthly and annual billing available.
          </p>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-28 px-6 relative">
        <div className="glow-orb w-[800px] h-[400px] bg-accent/10 top-0 left-1/2 -translate-x-1/2" />
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <h2 className="font-display font-800 text-5xl md:text-6xl text-ink-primary mb-6 leading-tight">
            Ready to ship your best clips yet?
          </h2>
          <p className="text-ink-secondary text-lg mb-10 max-w-xl mx-auto">
            Join 12,000+ creators using Cliply to turn raw footage into viral-ready reels.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard"
              className="btn-primary text-base font-medium text-white px-8 py-4 rounded-xl flex items-center justify-center gap-2"
            >
              Start for free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/dashboard"
              className="text-base font-medium text-ink-secondary px-8 py-4 rounded-xl border border-border hover:border-accent/30 hover:text-ink-primary transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" fill="currentColor" /> Watch demo
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-border-subtle py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent-bright to-accent flex items-center justify-center">
                <Scissors className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-display font-700 text-lg text-ink-primary">
                Clip<span className="text-accent-bright">ly</span>
              </span>
            </div>
            <div className="flex items-center gap-8 text-sm text-ink-muted">
              {['Privacy', 'Terms', 'Docs', 'Status', 'Contact'].map(link => (
                <a key={link} href="#" className="hover:text-ink-secondary transition-colors">{link}</a>
              ))}
            </div>
            <div className="text-xs text-ink-muted">
              © 2025 Cliply, Inc. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}
