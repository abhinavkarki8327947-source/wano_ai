import { Brain } from 'lucide-react';

export default function LoadingScreen() {
  return (
    <div className="min-h-screen aurora-bg flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <div className="relative">
          <div className="absolute inset-0 bg-accent-500/20 blur-2xl rounded-full animate-pulse-slow" />
          <div className="relative w-16 h-16 border-4 border-ink-700 border-t-accent-400 rounded-full animate-spin" />
        </div>
        <div className="flex items-center gap-2 text-accent-300">
          <Brain className="w-5 h-5" />
          <span className="text-sm font-medium tracking-wide">Loading Wano AI…</span>
        </div>
      </div>
    </div>
  );
}
