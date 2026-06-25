import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Trash2, Sparkles, MessageSquare, AlertCircle, Info } from 'lucide-react';
import { AICharacter, ChatMessage } from '../types';

interface ChatPanelProps {
  activeCharacter: AICharacter;
}

const PERSISTENCE_PREFIX = 'anime_animal_ai_chat_';

const QUICK_SUGGESTIONS: Record<string, string[]> = {
  neko: [
    "How do I say 'thank you for the food' in Japanese? 🍱",
    "What are some classic must-watch anime movies? 🎬",
    "Write a cute short poem about cherry blossoms! 🌸"
  ],
  kuma: [
    "What was the code of Bushido for samurai? ⚔️",
    "Explain the history and fall of Rome simply. 📜",
    "What is a wise philosophical lesson for handling anger? 🧘"
  ],
  usagi: [
    "Why can't anything travel faster than light? 🚀",
    "Explain how a black hole is formed. 🌌",
    "How does photosynthesis convert sunlight to energy? 🧪"
  ],
  ryu: [
    "Spin an epic mythical legend about a lost mountain kingdom. 🏔️",
    "What is the allegory of Plato's Cave? 📚",
    "Write a deep, poetic verse about the ocean's depth. 🌊"
  ],
  shiba: [
    "What is an API and how does it work? 💻",
    "Help me write a Python function to check for prime numbers. 🐍",
    "What is the difference between compiler and interpreter? 🛠️"
  ]
};

export default function ChatPanel({ activeCharacter }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat history from localStorage on mount or when character changes
  useEffect(() => {
    const saved = localStorage.getItem(`${PERSISTENCE_PREFIX}${activeCharacter.id}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setMessages(parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })));
      } catch (e) {
        setMessages([]);
      }
    } else {
      // Set default introductory message in theme
      setMessages([
        {
          id: 'welcome',
          role: 'model',
          text: `Konichiwa/Hello there! I am ${activeCharacter.name}. ${activeCharacter.tagline}

I specialize in **${activeCharacter.specialty}**. Ask me any question, about anything in the universe, and I will solve it for you with extreme precision and speed! 🚀`,
          timestamp: new Date()
        }
      ]);
    }
    setError(null);
  }, [activeCharacter]);

  // Save messages to localStorage when updated
  const saveMessages = (updatedMessages: ChatMessage[]) => {
    setMessages(updatedMessages);
    localStorage.setItem(
      `${PERSISTENCE_PREFIX}${activeCharacter.id}`,
      JSON.stringify(updatedMessages)
    );
  };

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    setError(null);
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    const newHistory = [...messages, userMessage];
    saveMessages(newHistory);
    setInput('');
    setIsLoading(true);

    try {
      // Build history for backend, taking last 10 messages to avoid large payloads
      const chatHistoryForBackend = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-10)
        .map((m) => ({
          role: m.role,
          text: m.text
        }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: textToSend,
          history: chatHistoryForBackend,
          aiId: activeCharacter.id
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Server returned an error.');
      }

      const data = await response.json();
      const aiReply: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'model',
        text: data.reply,
        timestamp: new Date()
      };

      saveMessages([...newHistory, aiReply]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to get a response from the server. Please try again!');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    localStorage.removeItem(`${PERSISTENCE_PREFIX}${activeCharacter.id}`);
    setMessages([
      {
        id: 'welcome',
        role: 'model',
        text: `Hey! I'm ${activeCharacter.name}. ${activeCharacter.tagline} Let's start fresh! Ask me anything!`,
        timestamp: new Date()
      }
    ]);
    setError(null);
  };

  const getBubbleTheme = (id: string) => {
    switch (id) {
      case 'neko':
        return {
          aiBubble: 'bg-rose-500 text-white border-2 border-rose-400 shadow-rose-500/20',
          titleColor: 'text-rose-100',
          containerBorder: 'border-8 border-rose-100 dark:border-rose-950/40',
        };
      case 'kuma':
        return {
          aiBubble: 'bg-amber-500 text-slate-900 border-2 border-amber-400 shadow-amber-500/20',
          titleColor: 'text-amber-900/80',
          containerBorder: 'border-8 border-amber-100 dark:border-amber-950/40',
        };
      case 'usagi':
        return {
          aiBubble: 'bg-cyan-500 text-white border-2 border-cyan-400 shadow-cyan-500/20',
          titleColor: 'text-cyan-100',
          containerBorder: 'border-8 border-cyan-100 dark:border-cyan-950/40',
        };
      case 'ryu':
        return {
          aiBubble: 'bg-indigo-600 text-white border-2 border-indigo-500 shadow-indigo-600/20',
          titleColor: 'text-indigo-100',
          containerBorder: 'border-8 border-indigo-100 dark:border-indigo-950/40',
        };
      case 'shiba':
        return {
          aiBubble: 'bg-emerald-600 text-white border-2 border-emerald-500 shadow-emerald-600/20',
          titleColor: 'text-emerald-100',
          containerBorder: 'border-8 border-emerald-100 dark:border-emerald-950/40',
        };
      default:
        return {
          aiBubble: 'bg-slate-800 text-slate-100 border-2 border-slate-700',
          titleColor: 'text-slate-400',
          containerBorder: 'border-8 border-slate-100 dark:border-slate-800',
        };
    }
  };

  const currentTheme = getBubbleTheme(activeCharacter.id);

  return (
    <div id="chat-panel-container" className={`grid grid-cols-1 lg:grid-cols-4 gap-6 h-[600px] rounded-[32px] overflow-hidden bg-slate-50/50 dark:bg-slate-900/30 shadow-xl transition-all duration-500 ${currentTheme.containerBorder} relative`}>
      
      {/* Floating Instant Response badge */}
      <div className="absolute top-3 right-3 bg-yellow-400 text-amber-950 text-[10px] font-black px-3.5 py-1 rounded-full shadow-md uppercase tracking-tight z-20 animate-pulse">
        Instant Response ON ⚡
      </div>

      {/* Sidebar: Selected AI Info & Quick Suggestions */}
      <div id="chat-sidebar" className="lg:col-span-1 p-5 border-r border-slate-100 dark:border-slate-800/80 flex flex-col justify-between bg-white dark:bg-slate-950 z-10">
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="text-4xl filter drop-shadow-md">{activeCharacter.avatar.includes(' ') ? activeCharacter.avatar.split(' ')[1] : activeCharacter.avatar}</span>
            <div>
              <h3 className="font-black text-slate-950 dark:text-white leading-tight uppercase tracking-tight text-sm">
                {activeCharacter.name}
              </h3>
              <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full ${activeCharacter.themeBadge}`}>
                Sensei Host
              </span>
            </div>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1 bg-amber-50/60 dark:bg-slate-900 p-3 rounded-2xl border-2 border-amber-100 dark:border-slate-800">
            <span className="font-black uppercase tracking-wider block text-rose-900 dark:text-slate-300">🎯 Specialty:</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">{activeCharacter.specialty}</span>
          </div>

          <div className="space-y-2">
            <h4 className="text-[10px] font-black text-rose-900 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Fast Prompts
            </h4>
            <div className="flex flex-col gap-2">
              {QUICK_SUGGESTIONS[activeCharacter.id]?.map((suggest, index) => (
                <button
                  key={index}
                  id={`suggest-btn-${index}`}
                  onClick={() => handleSend(suggest)}
                  disabled={isLoading}
                  className="text-left text-xs font-bold text-slate-700 dark:text-slate-300 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800/80 p-2.5 rounded-xl border-2 border-slate-100 dark:border-slate-800/60 transition-all duration-200 hover:border-slate-300 dark:hover:border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                  {suggest}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          id="clear-chat-btn"
          onClick={handleClear}
          className="mt-6 flex items-center justify-center gap-2 w-full py-2.5 border-2 border-rose-200 dark:border-rose-900 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 active:scale-95"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear conversation
        </button>
      </div>

      {/* Main Conversation Window */}
      <div id="chat-messages-area" className="lg:col-span-3 flex flex-col justify-between h-full bg-white dark:bg-slate-950 relative z-10">
        
        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[480px]">
          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <motion.div
                  key={msg.id}
                  id={`msg-bubble-${msg.id}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-3xl p-4 shadow-md leading-relaxed text-sm ${
                      isUser
                        ? 'bg-amber-100 border-2 border-amber-200 text-amber-950 rounded-tr-none dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 font-medium'
                        : `${currentTheme.aiBubble} rounded-tl-none`
                    }`}
                  >
                    {!isUser && (
                      <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest mb-1.5 opacity-90">
                        <span className="font-extrabold">{activeCharacter.name}'s Insights ⚡</span>
                        <span>•</span>
                        <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    )}
                    {isUser && (
                      <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest mb-1.5 opacity-80 justify-end">
                        <span>You</span>
                        <span>•</span>
                        <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    )}
                    
                    <p className="whitespace-pre-line font-medium leading-relaxed">{msg.text}</p>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Typing Indicator */}
          {isLoading && (
            <motion.div
              id="chat-typing-indicator"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className={`rounded-3xl p-4 ${currentTheme.aiBubble} rounded-tl-none shadow-md flex items-center gap-2`}>
                <span className="text-xs font-black uppercase tracking-widest">
                  {activeCharacter.name} is compiling
                </span>
                <div className="flex gap-1 items-center">
                  <span className="w-1.5 h-1.5 rounded-full animate-bounce bg-current" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full animate-bounce bg-current" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full animate-bounce bg-current" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </motion.div>
          )}

          {/* Error Banner */}
          {error && (
            <motion.div
              id="chat-error-banner"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-rose-50 dark:bg-rose-950/20 border-2 border-rose-200 dark:border-rose-900 p-3.5 rounded-2xl flex items-start gap-2.5 text-rose-600 dark:text-rose-400 text-xs"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-black block uppercase tracking-wider text-rose-800 dark:text-rose-450">Transmission Interruption</span>
                <p className="font-medium">{error}</p>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form
          id="chat-input-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3 bg-slate-50/50 dark:bg-slate-950"
        >
          <div className="relative flex-1">
            <input
              id="chat-message-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isLoading ? "Generating response..." : `Ask ${activeCharacter.name} anything...`}
              disabled={isLoading}
              className="w-full pl-5 pr-10 py-3.5 text-sm bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-rose-400 focus:ring-0 transition-all duration-200 disabled:opacity-50 text-slate-800 dark:text-slate-100 font-bold placeholder:text-slate-400"
            />
            <div className="absolute right-3.5 top-4 flex items-center text-slate-450">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          <button
            id="chat-submit-btn"
            type="submit"
            disabled={!input.trim() || isLoading}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white transition-all duration-200 shadow-lg ${
              input.trim() && !isLoading
                ? 'bg-rose-500 hover:bg-rose-600 active:scale-95'
                : 'bg-slate-200 dark:bg-slate-800 cursor-not-allowed text-slate-400'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
}
