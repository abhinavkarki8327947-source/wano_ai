import { Brain } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen aurora-bg flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Ambient glows */}
      <div className="aurora-glow w-96 h-96 bg-accent-500 top-[-10%] left-[-5%]" />
      <div className="aurora-glow w-80 h-80 bg-brand-500 bottom-[-10%] right-[-5%]" />

      <div className="w-full max-w-md animate-fade-in-up relative z-10">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-3 mb-8 group">
          <div className="relative">
            <div className="absolute inset-0 bg-accent-500/30 blur-lg rounded-xl group-hover:bg-accent-400/40 transition-all duration-300" />
            <div className="relative w-12 h-12 bg-gradient-to-br from-accent-500 to-accent-400 rounded-xl flex items-center justify-center shadow-lg shadow-accent-500/30">
              <Brain className="w-7 h-7 text-ink-950" />
            </div>
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">
            Wano<span className="text-accent-400"> AI</span>
          </span>
        </Link>

        {/* Card */}
        <div className="glass-card p-6 sm:p-8 shadow-2xl shadow-black/40">
          <h1 className="text-2xl font-bold text-white mb-1">{title}</h1>
          <p className="text-gray-400 text-sm mb-6">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
