import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Send, Plus, Trash2, MessageSquare, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

interface Conversation {
  id: string;
  title: string;
  updated_at: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export default function Chat() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const loadConversations = useCallback(async () => {
    setLoadingConvs(true);
    const { data } = await supabase
      .from('chat_conversations')
      .select('id, title, updated_at')
      .order('updated_at', { ascending: false });
    setConversations(data ?? []);
    setLoadingConvs(false);
    return data ?? [];
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const loadMessages = useCallback(async (convId: string) => {
    setLoadingMsgs(true);
    const { data } = await supabase
      .from('chat_messages')
      .select('id, role, content, created_at')
      .eq('conversation_id', convId)
      .order('created_at', { ascending: true });
    setMessages(data ?? []);
    setLoadingMsgs(false);
  }, []);

  useEffect(() => {
    if (activeId) loadMessages(activeId);
    else setMessages([]);
  }, [activeId, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const newConversation = async (): Promise<string> => {
    const title = `Chat · ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    const { data } = await supabase
      .from('chat_conversations')
      .insert({ title })
      .select('id, title, updated_at')
      .single();
    if (data) {
      setConversations((prev) => [data, ...prev]);
      setActiveId(data.id);
      setMessages([]);
      setSidebarOpen(false);
      return data.id;
    }
    return activeId ?? '';
  };

  const handleNewChat = async () => {
    await newConversation();
    inputRef.current?.focus();
  };

  const deleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await supabase.from('chat_conversations').delete().eq('id', id);
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setMessages([]);
    }
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || sending) return;

    setError(null);
    setSending(true);
    setInput('');

    let convId = activeId;
    if (!convId) {
      convId = await newConversation();
    }

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      await supabase.from('chat_messages').insert({
        conversation_id: convId,
        role: 'user',
        content: text,
      });

      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-chat`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
          },
          body: JSON.stringify({
            messages: [...messages.map((m) => ({ role: m.role, content: m.content })), { role: 'user', content: text }],
          }),
        }
      );

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.error || `Request failed (${response.status})`);
      }

      const data = await response.json();
      const reply: string = data.reply || 'Sorry, I could not generate a response.';

      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: reply,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);

      await supabase.from('chat_messages').insert({
        conversation_id: convId,
        role: 'assistant',
        content: reply,
      });

      await supabase
        .from('chat_conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', convId);

      loadConversations();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong';
      setError(msg);
      setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen aurora-bg flex flex-col">
      <Navbar />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 fixed lg:relative inset-y-0 left-0 z-40 w-72 bg-ink-900/95 backdrop-blur-xl border-r border-ink-700/50 flex flex-col transition-transform duration-300 pt-16 lg:pt-0`}
        >
          <div className="p-4">
            <button
              onClick={handleNewChat}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-accent-600 to-accent-400 hover:from-accent-500 hover:to-accent-300 text-ink-950 font-semibold py-2.5 rounded-xl transition-all duration-300 shadow-lg shadow-accent-500/20"
            >
              <Plus className="w-4 h-4" />
              New Chat
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-2 pb-4">
            {loadingConvs ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-5 h-5 text-gray-500 animate-spin" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="text-center py-8 px-4">
                <MessageSquare className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No conversations yet</p>
                <p className="text-xs text-gray-600 mt-1">Start a new chat to begin</p>
              </div>
            ) : (
              <div className="space-y-1">
                {conversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => {
                      setActiveId(conv.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full group flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-all duration-200 ${
                      activeId === conv.id
                        ? 'bg-accent-500/10 text-accent-300'
                        : 'text-gray-400 hover:text-white hover:bg-ink-800/60'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4 flex-shrink-0" />
                    <span className="flex-1 text-sm truncate">{conv.title}</span>
                    <Trash2
                      onClick={(e) => deleteConversation(conv.id, e)}
                      className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 transition-all flex-shrink-0"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Sidebar overlay (mobile) */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Chat area */}
        <main className="flex-1 flex flex-col min-w-0">
          {/* Mobile sidebar toggle */}
          <div className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-ink-700/50 bg-ink-900/50">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg hover:bg-ink-800 transition-colors"
            >
              <MessageSquare className="w-5 h-5 text-gray-400" />
            </button>
            <span className="text-sm text-gray-300">
              {activeId ? conversations.find((c) => c.id === activeId)?.title ?? 'Chat' : 'New chat'}
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
            {messages.length === 0 && !loadingMsgs ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center max-w-md animate-fade-in">
                  <div className="relative inline-block mb-6">
                    <div className="absolute inset-0 bg-accent-500/20 blur-2xl rounded-full" />
                    <div className="relative w-20 h-20 bg-gradient-to-br from-accent-500 to-accent-400 rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-accent-500/20">
                      <Brain className="w-10 h-10 text-ink-950" />
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">Wano AI Study Chat</h2>
                  <p className="text-gray-400 mb-6">
                    Ask me anything — I can explain concepts, solve problems, create study plans, and more.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        onClick={() => {
                          setInput(s);
                          inputRef.current?.focus();
                        }}
                        className="text-left p-3 rounded-xl bg-ink-850/60 border border-ink-700/50 hover:border-accent-500/40 text-sm text-gray-300 hover:text-white transition-all duration-200"
                      >
                        <Sparkles className="w-4 h-4 text-accent-400 mb-1.5" />
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto space-y-6">
                {loadingMsgs && (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-5 h-5 text-gray-500 animate-spin" />
                  </div>
                )}
                {messages.map((msg) => (
                  <MessageBubble key={msg.id} message={msg} />
                ))}
                {sending && (
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-500 to-accent-400 flex items-center justify-center flex-shrink-0">
                      <Brain className="w-5 h-5 text-ink-950" />
                    </div>
                    <div className="flex items-center gap-1.5 py-3">
                      <span className="w-2 h-2 bg-accent-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-accent-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-accent-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="px-4 sm:px-6 pb-2">
              <div className="max-w-3xl mx-auto flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm animate-slide-down">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span className="flex-1">{error}</span>
                <button onClick={() => setError(null)} className="text-red-400 hover:text-red-300 text-xs">
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Input */}
          <div className="border-t border-ink-700/50 bg-ink-900/50 backdrop-blur-xl p-4 sm:p-6">
            <div className="max-w-3xl mx-auto">
              <div className="relative flex items-end gap-3 bg-ink-850/60 border border-ink-600/50 rounded-2xl p-2 focus-within:border-accent-500/60 focus-within:ring-2 focus-within:ring-accent-500/20 transition-all duration-200">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  placeholder="Ask Wano AI anything…"
                  className="flex-1 bg-transparent text-gray-100 placeholder-gray-500 resize-none outline-none px-3 py-2.5 max-h-40 overflow-y-auto"
                  style={{ minHeight: '44px' }}
                />
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() || sending}
                  className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-accent-500 to-accent-400 hover:from-accent-400 hover:to-accent-300 text-ink-950 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-accent-500/20"
                >
                  {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-xs text-gray-600 mt-2 text-center">
                Wano AI can make mistakes. Verify important information.
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex items-start gap-3 animate-fade-in-up ${isUser ? 'flex-row-reverse' : ''}`}>
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
          isUser
            ? 'bg-ink-700'
            : 'bg-gradient-to-br from-accent-500 to-accent-400'
        }`}
      >
        {isUser ? (
          <span className="text-sm font-bold text-gray-300">You</span>
        ) : (
          <Brain className="w-5 h-5 text-ink-950" />
        )}
      </div>
      <div
        className={`px-4 py-3 rounded-2xl max-w-[80%] ${
          isUser
            ? 'bg-accent-500/10 border border-accent-500/20 text-gray-100'
            : 'bg-ink-850/60 border border-ink-700/50 text-gray-200'
        }`}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  );
}

const SUGGESTIONS = [
  'Explain quantum entanglement in simple terms',
  'Help me create a study plan for finals week',
  'What are the key differences between mitosis and meiosis?',
  'Write a summary of the French Revolution',
];
