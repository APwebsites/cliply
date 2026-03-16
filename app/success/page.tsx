import Link from 'next/link'
import { CheckCircle2, Zap, ArrowRight } from 'lucide-react'

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-8">
      <div className="glass rounded-3xl p-12 border border-green-500/20 bg-green-500/5 text-center max-w-md w-full">
        <div className="w-16 h-16 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center mx-auto mb-6 animate-pulse-glow">
          <CheckCircle2 className="w-8 h-8 text-green-400" />
        </div>

        <div className="inline-flex items-center gap-2 bg-accent/15 border border-accent/25 rounded-full px-4 py-1.5 mb-4">
          <Zap className="w-3.5 h-3.5 text-accent-bright" />
          <span className="text-xs text-accent-bright font-medium">Pro activated</span>
        </div>

        <h1 className="font-display font-800 text-3xl text-ink-primary mb-3">
          Welcome to Pro!
        </h1>
        <p className="text-ink-secondary mb-8 leading-relaxed">
          You now have unlimited exports, up to 4-hour videos, no watermarks, and custom clip length settings.
        </p>

        <div className="space-y-2 text-sm text-ink-secondary text-left mb-8">
          {[
            'Unlimited exports per month',
            'Videos up to 4 hours long',
            '1080p export quality',
            'No watermark on exports',
            'Custom clip length settings',
            'Priority processing queue',
          ].map(f => (
            <div key={f} className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
              {f}
            </div>
          ))}
        </div>

        <Link
          href="/dashboard"
          className="btn-primary w-full py-3.5 rounded-xl text-sm font-medium text-white flex items-center justify-center gap-2"
        >
          Go to Dashboard <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )
}
