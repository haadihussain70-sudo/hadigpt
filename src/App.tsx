import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, MessageSquare, Award, Flame, HelpCircle, GraduationCap, Paintbrush } from 'lucide-react';
import { AI_CHARACTERS } from './data';
import { AICharacter } from './types';
import AISelector from './components/AISelector';
import ChatPanel from './components/ChatPanel';
import QuizPanel from './components/QuizPanel';
import ImagePanel from './components/ImagePanel';

export default function App() {
  const [activeChar, setActiveChar] = useState<AICharacter>(AI_CHARACTERS[0]);
  const [activeTab, setActiveTab] = useState<'chat' | 'quiz' | 'draw'>('chat');
  const [streak, setStreak] = useState(0);

  // Load a learning streak counter from local storage for gamification and fun!
  useEffect(() => {
    const savedStreak = localStorage.getItem('knowledge_streak');
    if (savedStreak) {
      setStreak(parseInt(savedStreak, 10));
    } else {
      // Initialize with random streak or 1 for extra excitement
      setStreak(3);
      localStorage.setItem('knowledge_streak', '3');
    }
  }, []);

  const handleIncrementStreak = () => {
    const next = streak + 1;
    setStreak(next);
    localStorage.setItem('knowledge_streak', next.toString());
  };

  const getAmbientBlobColor = (id: string) => {
    switch (id) {
      case 'neko': return 'bg-rose-400/20 dark:bg-rose-900/10';
      case 'kuma': return 'bg-amber-400/20 dark:bg-amber-900/10';
      case 'usagi': return 'bg-cyan-400/20 dark:bg-cyan-900/10';
      case 'ryu': return 'bg-indigo-400/20 dark:bg-indigo-900/10';
      case 'shiba': return 'bg-emerald-400/20 dark:bg-emerald-900/10';
      default: return 'bg-slate-400/20';
    }
  };

  return (
    <div className="relative min-h-screen bg-amber-50 dark:bg-slate-950 font-sans selection:bg-rose-500 selection:text-white transition-colors duration-300 overflow-x-hidden">
      
      {/* Dynamic Ambient Background Blobs */}
      <div className="absolute top-0 inset-x-0 h-[500px] pointer-events-none overflow-hidden z-0">
        <div className={`absolute -top-40 -left-40 w-96 h-96 rounded-full filter blur-3xl animate-slow-pulse transition-all duration-700 ${getAmbientBlobColor(activeChar.id)}`} />
        <div className={`absolute -top-40 -right-40 w-96 h-96 rounded-full filter blur-3xl animate-slow-pulse transition-all duration-700 ${getAmbientBlobColor(activeChar.id)}`} style={{ animationDelay: '2s' }} />
      </div>

      {/* Main Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-6 md:py-10 space-y-8">
        
        {/* Glorious Gradient Header from Vibrant Palette Theme */}
        <header className="h-24 bg-gradient-to-r from-rose-500 via-orange-400 to-amber-400 flex items-center justify-between px-6 md:px-8 shadow-2xl z-10 rounded-[32px] border-4 border-white dark:border-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-3xl shadow-inner select-none">🐾</div>
            <h1 className="text-white text-2xl md:text-3xl font-black tracking-tighter uppercase italic">AnimAI Hub</h1>
          </div>
          <div className="flex items-center gap-4 md:gap-6">
            <div className="flex flex-col items-end">
              <span className="text-white/80 text-[10px] font-black uppercase tracking-widest leading-none">Knowledge Streak</span>
              <span className="text-white text-lg md:text-xl font-black italic">{streak} Days 🔥</span>
            </div>
            <button className="bg-white text-rose-500 font-black px-4 md:px-6 py-2 rounded-full shadow-md hover:scale-105 active:scale-95 transition-transform text-xs uppercase tracking-wider">
              PRO MODE
            </button>
          </div>
        </header>

        {/* AI Character Selection Bar */}
        <section className="bg-white/80 dark:bg-slate-900/60 p-5 rounded-[32px] border-4 border-rose-100 dark:border-rose-950/20 shadow-lg">
          <AISelector selectedId={activeChar.id} onSelect={(char) => setActiveChar(char)} />
        </section>

        {/* Mode Selector and Main Section Container */}
        <main className="space-y-6">
          
          {/* Tabs Navigation in Gorgeous Rounded Button Styles */}
          <div className="flex justify-center gap-4 border-b-4 border-rose-100 dark:border-slate-900 pb-4">
            {/* Tab 1: Chat Mode */}
            <button
              id="tab-chat"
              onClick={() => setActiveTab('chat')}
              className={`px-6 md:px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-200 flex items-center gap-2 border-4 ${
                activeTab === 'chat'
                  ? 'bg-rose-500 border-rose-400 text-white shadow-md scale-105'
                  : 'bg-white border-slate-150 text-slate-500 hover:text-slate-700 dark:bg-slate-900 dark:border-slate-800'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Smart AI Chat</span>
            </button>

            {/* Tab 2: Quiz Mode */}
            <button
              id="tab-quiz"
              onClick={() => {
                setActiveTab('quiz');
                handleIncrementStreak(); // Reward user for entering study mode
              }}
              className={`px-6 md:px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-200 flex items-center gap-2 border-4 ${
                activeTab === 'quiz'
                  ? 'bg-rose-500 border-rose-400 text-white shadow-md scale-105'
                  : 'bg-white border-slate-150 text-slate-500 hover:text-slate-700 dark:bg-slate-900 dark:border-slate-800'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Trivia & Quiz Challenge</span>
            </button>

            {/* Tab 3: Draw / Image Gen Mode */}
            <button
              id="tab-draw"
              onClick={() => {
                setActiveTab('draw');
                handleIncrementStreak(); // Reward user for visual creativity
              }}
              className={`px-6 md:px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-200 flex items-center gap-2 border-4 ${
                activeTab === 'draw'
                  ? 'bg-rose-500 border-rose-400 text-white shadow-md scale-105'
                  : 'bg-white border-slate-150 text-slate-500 hover:text-slate-700 dark:bg-slate-900 dark:border-slate-800'
              }`}
            >
              <Paintbrush className="w-4 h-4" />
              <span>AI Paint & Draw</span>
            </button>
          </div>

          {/* Active Mode Content Panel (Clean wrapper, panel borders are handled individually by the components for accurate themes!) */}
          <div className="relative overflow-hidden min-h-[400px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab + '-' + activeChar.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="h-full"
              >
                {activeTab === 'chat' ? (
                  <ChatPanel activeCharacter={activeChar} />
                ) : activeTab === 'quiz' ? (
                  <QuizPanel activeCharacter={activeChar} />
                ) : (
                  <ImagePanel activeCharacter={activeChar} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

        </main>

        {/* Footer */}
        <footer className="h-auto bg-rose-950/5 dark:bg-slate-900/40 rounded-[24px] flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 border-2 border-rose-200/10 px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black text-rose-900/60 dark:text-slate-400 uppercase tracking-widest">System Status: Optimal</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-rose-900/60 dark:text-slate-400 uppercase tracking-widest">Response Time: 0.02ms</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-rose-900/60 dark:text-slate-400 uppercase tracking-widest">Knowledge Base: Infinity+</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
