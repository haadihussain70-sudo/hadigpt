import { motion } from 'motion/react';
import { Sparkles, Brain, Code, BookOpen, Compass } from 'lucide-react';
import { AICharacter } from '../types';
import { AI_CHARACTERS } from '../data';

interface AISelectorProps {
  selectedId: string;
  onSelect: (character: AICharacter) => void;
}

export default function AISelector({ selectedId, onSelect }: AISelectorProps) {
  const getSpecialtyIcon = (id: string) => {
    switch (id) {
      case 'neko':
        return <Sparkles className="w-4 h-4 text-rose-500" />;
      case 'kuma':
        return <BookOpen className="w-4 h-4 text-amber-500" />;
      case 'usagi':
        return <Compass className="w-4 h-4 text-cyan-500" />;
      case 'ryu':
        return <Brain className="w-4 h-4 text-indigo-500" />;
      case 'shiba':
        return <Code className="w-4 h-4 text-emerald-500" />;
      default:
        return <Sparkles className="w-4 h-4" />;
    }
  };

  const getBorderColor = (id: string, isSelected: boolean) => {
    if (!isSelected) {
      return 'border-4 border-slate-150 dark:border-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700 opacity-85 hover:opacity-100 bg-white/90 dark:bg-slate-900';
    }
    switch (id) {
      case 'neko': return 'border-4 border-rose-400 dark:border-rose-500 bg-white dark:bg-slate-900 shadow-lg shadow-rose-500/10 ring-4 ring-rose-500/15';
      case 'kuma': return 'border-4 border-amber-400 dark:border-amber-500 bg-white dark:bg-slate-900 shadow-lg shadow-amber-500/10 ring-4 ring-amber-500/15';
      case 'usagi': return 'border-4 border-cyan-400 dark:border-cyan-500 bg-white dark:bg-slate-900 shadow-lg shadow-cyan-500/10 ring-4 ring-cyan-500/15';
      case 'ryu': return 'border-4 border-indigo-400 dark:border-indigo-500 bg-white dark:bg-slate-900 shadow-lg shadow-indigo-500/10 ring-4 ring-indigo-500/15';
      case 'shiba': return 'border-4 border-emerald-400 dark:border-emerald-500 bg-white dark:bg-slate-900 shadow-lg shadow-emerald-500/10 ring-4 ring-emerald-500/15';
      default: return 'border-4 border-slate-400';
    }
  };

  return (
    <div id="ai-selector-container" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 id="ai-selector-heading" className="text-xl font-black uppercase tracking-tight text-rose-900 dark:text-rose-100 flex items-center gap-2">
          <span>Select Your Sensei</span>
          <span className="text-xs font-bold text-rose-800 dark:text-rose-300 bg-rose-100 dark:bg-rose-900/50 px-2.5 py-0.5 rounded-full uppercase">
            Active Team
          </span>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {AI_CHARACTERS.map((char) => {
          const isSelected = char.id === selectedId;
          return (
            <motion.div
              key={char.id}
              id={`ai-card-${char.id}`}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelect(char)}
              className={`cursor-pointer rounded-[24px] p-4 transition-all duration-300 flex flex-col justify-between h-full relative overflow-hidden ${getBorderColor(char.id, isSelected)}`}
            >
              {/* Vibrant Corner Accent for selected card */}
              {isSelected && (
                <div className={`absolute right-0 top-0 w-12 h-12 opacity-25 rounded-bl-full ${
                  char.id === 'neko' ? 'bg-rose-400' :
                  char.id === 'kuma' ? 'bg-amber-400' :
                  char.id === 'usagi' ? 'bg-cyan-400' :
                  char.id === 'ryu' ? 'bg-indigo-400' :
                  'bg-emerald-400'
                }`} />
              )}

              <div className="space-y-3 z-10">
                {/* Header: Avatar and Badge */}
                <div className="flex items-start justify-between">
                  <div className="text-4xl filter drop-shadow-sm select-none">
                    {char.avatar.includes(' ') ? char.avatar.split(' ')[1] : char.avatar}
                  </div>
                  <div className={`px-2 py-1 rounded-md text-[10px] font-black tracking-wider uppercase flex items-center gap-1 ${char.themeBadge}`}>
                    {getSpecialtyIcon(char.id)}
                    <span>{char.id}</span>
                  </div>
                </div>

                {/* Name and Tagline */}
                <div>
                  <h3 className="font-black text-slate-900 dark:text-white uppercase text-sm">
                    {char.name}
                  </h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold italic mt-0.5 line-clamp-1">
                    {char.tagline}
                  </p>
                </div>

                {/* Specialty */}
                <div className="text-[10px] font-black uppercase text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-1.5 rounded-xl border border-slate-100 dark:border-slate-800 line-clamp-1">
                  🎯 {char.specialty}
                </div>

                {/* Description */}
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 font-medium">
                  {char.description}
                </p>
              </div>

              {/* Selection Status Bar */}
              <div className="mt-4 pt-2 border-t border-slate-100 dark:border-slate-800/50 flex items-center justify-between text-[10px] font-black uppercase tracking-wider z-10">
                <span className="text-slate-400 dark:text-slate-500">
                  Ready
                </span>
                {isSelected ? (
                  <span className={`font-black ${char.themeText} flex items-center gap-1`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                    Sensei ON
                  </span>
                ) : (
                  <span className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400">
                    Select &rarr;
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
