import { Link } from 'react-router-dom';
import { MessageSquare, BookOpen, Sparkles, ArrowRight, Brain, Clock, TrendingUp } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const firstName = (profile?.full_name || 'there').split(' ')[0];

  return (
    <div className="min-h-screen aurora-bg">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Hero */}
        <div className="animate-fade-in-up mb-10">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-accent-400" />
            <span className="text-sm text-accent-300 font-medium">Welcome back</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Hello, {firstName} <span className="text-accent-400">👋</span>
          </h1>
          <p className="text-gray-400 max-w-2xl">
            Your AI-powered study companion is ready. Ask questions, explore topics, and accelerate your learning.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <StatCard icon={MessageSquare} label="Chat Conversations" value="—" hint="Start chatting to see" />
          <StatCard icon={Clock} label="Study Time" value="—" hint="Track your progress" />
          <StatCard icon={TrendingUp} label="Topics Explored" value="—" hint="Grow your knowledge" />
        </div>

        {/* Action cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AI Chat */}
          <Link
            to="/chat"
            className="group glass-card p-8 hover:border-accent-500/40 transition-all duration-300 relative overflow-hidden"
          >
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-accent-500/10 rounded-full blur-3xl group-hover:bg-accent-400/15 transition-all duration-500" />
            <div className="relative">
              <div className="w-14 h-14 bg-gradient-to-br from-accent-500 to-accent-400 rounded-2xl flex items-center justify-center mb-5 shadow-lg shadow-accent-500/20">
                <Brain className="w-7 h-7 text-ink-950" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">AI Study Chat</h3>
              <p className="text-gray-400 text-sm mb-5 leading-relaxed">
                Ask anything — get clear explanations, step-by-step solutions, and study guidance tailored to you.
                Your full conversation history is saved automatically.
              </p>
              <div className="flex items-center gap-2 text-accent-400 text-sm font-medium group-hover:gap-3 transition-all duration-200">
                Start chatting
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </Link>

          {/* Study Resources */}
          <div className="glass-card p-8 relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-brand-500/10 rounded-full blur-3xl" />
            <div className="relative">
              <div className="w-14 h-14 bg-gradient-to-br from-brand-500 to-brand-400 rounded-2xl flex items-center justify-center mb-5 shadow-lg shadow-brand-500/20">
                <BookOpen className="w-7 h-7 text-ink-950" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Study Resources</h3>
              <p className="text-gray-400 text-sm mb-5 leading-relaxed">
                Curated learning materials and guides to complement your AI conversations. Coming soon —
                flashcards, quizzes, and personalized study plans.
              </p>
              <div className="flex items-center gap-2 text-gray-500 text-sm font-medium">
                <Sparkles className="w-4 h-4" />
                Coming soon
              </div>
            </div>
          </div>
        </div>

        {/* Account info */}
        <div className="glass-card p-6 mt-6">
          <h3 className="text-sm font-medium text-gray-400 mb-4">Account</h3>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
            <div>
              <p className="text-xs text-gray-500 mb-1">Name</p>
              <p className="text-sm text-white">{profile?.full_name || 'Not set'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Email</p>
              <p className="text-sm text-white">{user?.email}</p>
            </div>
            <Link
              to="/profile"
              className="sm:ml-auto text-sm text-accent-400 hover:text-accent-300 font-medium transition-colors"
            >
              Edit profile →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-lg bg-ink-800/60 flex items-center justify-center">
          <Icon className="w-5 h-5 text-accent-400" />
        </div>
        <span className="text-sm text-gray-400">{label}</span>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-gray-500 mt-1">{hint}</p>
    </div>
  );
}
