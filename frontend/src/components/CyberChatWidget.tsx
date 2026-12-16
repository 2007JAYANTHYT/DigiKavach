import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { Bot, PhoneCall, Send, Sparkles, X } from 'lucide-react';
import api from '../services/api';
import { ENDPOINTS } from '../services/endpoints';
import { useAuth } from '../features/auth/useAuth';
import { useLanguage } from '../hooks/useLanguage';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode?: string;
}

export function CyberChatWidget() {
  const { isAuthenticated } = useAuth();
  const { language, t } = useLanguage();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  const isAuthScreen = pathname === '/login' || pathname === '/register' || pathname === '/auth/callback';

  useEffect(() => {
    if (open && endRef.current && typeof endRef.current.scrollIntoView === 'function') {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, pending]);

  if (!isAuthenticated || isAuthScreen) {
    return null;
  }

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || pending) return;

    setError('');
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setPending(true);

    try {
      const res = await api.post<{ reply: string; mode: string }>(ENDPOINTS.ANALYZER.CHAT, {
        message: trimmed,
        language,
        page_context: pathname,
        history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.data.reply,
          mode: res.data.mode,
        },
      ]);
    } catch {
      setError(t('chatbot.error'));
    } finally {
      setPending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const starterChips = [t('chatbot.chipUpi'), t('chatbot.chipPhish'), t('chatbot.chipEmergency')];

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label={t('chatbot.title')}
          className="flex w-[calc(100vw-2rem)] sm:w-[390px] max-h-[75vh] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-[#1e2e52] dark:bg-[#0b132b] animate-pop-in"
        >
          <header className="flex items-center justify-between bg-gradient-to-r from-[#0b132b] via-[#1b2a63] to-[#4338ca] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <Bot className="h-5 w-5 text-sky-300" />
              </span>
              <div>
                <h2 className="text-sm font-bold leading-tight flex items-center gap-1.5">
                  <span>{t('chatbot.title')}</span>
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                </h2>
                <p className="text-[11px] text-sky-200">{t('chatbot.subtitle')}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t('chatbot.closeLabel')}
              className="rounded-lg p-1.5 text-slate-200 hover:bg-white/15 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70 dark:bg-[#050a18]">
            <div className="rounded-2xl border border-indigo-200/80 bg-white p-3 text-xs text-slate-700 leading-relaxed dark:border-[#1e2e52] dark:bg-[#0c162d] dark:text-slate-200">
              {t('chatbot.welcome')}
            </div>

            {messages.length === 0 && (
              <div className="flex flex-wrap gap-1.5">
                {starterChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => void sendMessage(chip)}
                    className="rounded-full border border-indigo-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-indigo-800 hover:bg-indigo-50 dark:border-[#2a3f78] dark:bg-[#111d42] dark:text-sky-200 dark:hover:bg-[#18295c] cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-[#121f4a] to-[#4338ca] text-white'
                      : 'border border-slate-200 bg-white text-slate-800 dark:border-[#1e2e52] dark:bg-[#0c162d] dark:text-slate-100'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {pending && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 dark:border-[#1e2e52] dark:bg-[#0c162d] dark:text-slate-300">
                  {t('chatbot.sending')}
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-800 dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-200">
                {error}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-slate-200 bg-white px-3 py-2.5 space-y-2 dark:border-[#1e2e52] dark:bg-[#0b132b]">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('chatbot.placeholder')}
                maxLength={1500}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 dark:border-[#1e2e52] dark:bg-[#050a18] dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <button
                type="submit"
                disabled={!input.trim() || pending}
                aria-label={t('chatbot.send')}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#4338ca] to-[#0284c7] text-white disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400">
              <span>{t('chatbot.disclaimer')}</span>
              <a
                href="tel:1930"
                className="inline-flex shrink-0 items-center gap-1 font-bold text-[#e03131] dark:text-red-400 hover:underline"
              >
                <PhoneCall className="h-3 w-3" />
                1930
              </a>
            </div>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? t('chatbot.closeLabel') : t('chatbot.openLabel')}
        className="flex items-center gap-2 rounded-full border border-sky-400/35 bg-gradient-to-r from-[#0b132b] via-[#1b2a63] to-[#4338ca] px-4 py-3 text-sm font-bold text-white shadow-xl transition-transform hover:scale-[1.03] active:scale-95 cursor-pointer"
      >
        <Bot className="h-5 w-5 text-sky-300" />
        <span>{t('chatbot.openLabel')}</span>
      </button>
    </div>
  );
}
