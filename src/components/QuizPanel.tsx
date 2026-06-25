import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Sparkles, AlertCircle, HelpCircle, Check, X, Award, RefreshCw, Star, Info, ArrowRight, Brain } from 'lucide-react';
import { AICharacter, QuizQuestion, QuizState } from '../types';

interface QuizPanelProps {
  activeCharacter: AICharacter;
}

const PRESET_TOPICS = [
  { name: 'General Trivia 🌍', value: 'General Knowledge Trivia' },
  { name: 'Science & Space 🧪', value: 'Science, Space, Astronomy, and physics' },
  { name: 'World History 📜', value: 'World History, civilizations, and historic facts' },
  { name: 'Anime & Pop Culture 🌸', value: 'Anime, manga, pop culture, and video games' },
  { name: 'Coding & Tech Logic 💻', value: 'Computer science, logic puzzles, coding, and software' }
];

const LOADING_MESSAGES: Record<string, string[]> = {
  neko: [
    "Meow! Checking the anime archives... 🐾",
    "Preparing the rose-pink stage for your grand entrance! 🌸",
    "Neko-Sensei is double-checking the scrolls of kawaii knowledge! ✨"
  ],
  kuma: [
    "Sharpening our mental swords... ⚔️",
    "Consulting ancient maps and samurai journals... 📜",
    "Patience, disciple. Great wisdom requires deep compilation... 🐻"
  ],
  usagi: [
    "Charging carrot rocket thrusters to 100%! 🚀",
    "Scanning atoms and celestial coordinates... 🌌",
    "Preparing quiz particles in the hyper-collider! 🧪"
  ],
  ryu: [
    "Awakening the ancient dragon spirits... 🐉",
    "Unfurling the cosmic tapestries of literature... ✨",
    "Translating the majestic scrolls of the ages... 📚"
  ],
  shiba: [
    "Initializing trivia.sh module... ⚡",
    "Compiling question.ts and refactoring correct answers... 💻",
    "Syncing with the local blockchain of cyber-shiba... 🕶️"
  ]
};

export default function QuizPanel({ activeCharacter }: QuizPanelProps) {
  const [setup, setSetup] = useState({
    topic: '',
    customTopic: '',
    difficulty: 'medium'
  });

  const [quizState, setQuizState] = useState<QuizState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);

  // Rotate loading messages
  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % (LOADING_MESSAGES[activeCharacter.id]?.length || 3));
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isLoading, activeCharacter]);

  const handleStartQuiz = async () => {
    const finalTopic = setup.topic === 'custom' ? setup.customTopic.trim() : setup.topic;
    if (!finalTopic) {
      setError('Please choose or enter a valid quiz topic!');
      return;
    }

    setError(null);
    setIsLoading(true);
    setLoadingMsgIdx(0);

    try {
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: finalTopic,
          aiId: activeCharacter.id,
          difficulty: setup.difficulty
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to generate questions. Please try again!');
      }

      const data = await response.json();
      if (!Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error('Received invalid quiz questions data structure. Please retry!');
      }

      setQuizState({
        questions: data.questions,
        currentQuestionIndex: 0,
        userScore: 0,
        selectedOptionIndex: null,
        isAnswerSubmitted: false,
        isCompleted: false,
        topic: finalTopic,
        difficulty: setup.difficulty
      });
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while generating the quiz. Try another topic!');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectOption = (index: number) => {
    if (quizState?.isAnswerSubmitted) return;
    setQuizState((prev) => prev ? { ...prev, selectedOptionIndex: index } : null);
  };

  const handleSubmitAnswer = () => {
    if (!quizState || quizState.selectedOptionIndex === null || quizState.isAnswerSubmitted) return;

    const currentQuestion = quizState.questions[quizState.currentQuestionIndex];
    const isCorrect = quizState.selectedOptionIndex === currentQuestion.correctAnswerIndex;

    setQuizState((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        isAnswerSubmitted: true,
        userScore: isCorrect ? prev.userScore + 1 : prev.userScore
      };
    });
  };

  const handleNextQuestion = () => {
    if (!quizState) return;

    const isLastQuestion = quizState.currentQuestionIndex === quizState.questions.length - 1;

    setQuizState((prev) => {
      if (!prev) return null;
      if (isLastQuestion) {
        return { ...prev, isCompleted: true };
      } else {
        return {
          ...prev,
          currentQuestionIndex: prev.currentQuestionIndex + 1,
          selectedOptionIndex: null,
          isAnswerSubmitted: false
        };
      }
    });
  };

  const handleResetQuiz = () => {
    setQuizState(null);
    setError(null);
  };

  const getPerformanceRating = (score: number, total: number) => {
    const pct = score / total;
    if (pct === 1) return { title: 'Academic Master 🌟', desc: 'A perfect score! You are truly legendary!' };
    if (pct >= 0.8) return { title: 'Knowledge Seeker 🧠', desc: 'Incredible job! Your brilliance shines brightly.' };
    if (pct >= 0.5) return { title: 'Adept Learner 📖', desc: 'Good effort! You have a solid grasp of this topic.' };
    return { title: 'Curious Novice 🌱', desc: 'Keep learning! Every mistake is a step toward greatness.' };
  };

  const getThemeColors = (id: string) => {
    switch (id) {
      case 'neko':
        return {
          border: 'border-8 border-rose-100 dark:border-rose-950/40',
          titleText: 'text-rose-950 dark:text-rose-100',
          accentBg: 'bg-rose-50 dark:bg-rose-950/30',
          accentBorder: 'border-rose-200 dark:border-rose-900',
          selectedBorder: 'border-4 border-rose-400 bg-rose-50/50 text-rose-900',
        };
      case 'kuma':
        return {
          border: 'border-8 border-amber-100 dark:border-amber-950/40',
          titleText: 'text-amber-950 dark:text-amber-100',
          accentBg: 'bg-amber-50 dark:bg-amber-950/30',
          accentBorder: 'border-amber-200 dark:border-amber-900',
          selectedBorder: 'border-4 border-amber-400 bg-amber-50/50 text-amber-950',
        };
      case 'usagi':
        return {
          border: 'border-8 border-cyan-100 dark:border-cyan-950/40',
          titleText: 'text-cyan-950 dark:text-cyan-100',
          accentBg: 'bg-cyan-50 dark:bg-cyan-950/30',
          accentBorder: 'border-cyan-200 dark:border-cyan-900',
          selectedBorder: 'border-4 border-cyan-400 bg-cyan-50/50 text-cyan-900',
        };
      case 'ryu':
        return {
          border: 'border-8 border-indigo-100 dark:border-indigo-950/40',
          titleText: 'text-indigo-950 dark:text-indigo-100',
          accentBg: 'bg-indigo-50 dark:bg-indigo-950/30',
          accentBorder: 'border-indigo-200 dark:border-indigo-900',
          selectedBorder: 'border-4 border-indigo-400 bg-indigo-50/50 text-indigo-900',
        };
      case 'shiba':
        return {
          border: 'border-8 border-emerald-100 dark:border-emerald-950/40',
          titleText: 'text-emerald-950 dark:text-emerald-100',
          accentBg: 'bg-emerald-50 dark:bg-emerald-950/30',
          accentBorder: 'border-emerald-200 dark:border-emerald-900',
          selectedBorder: 'border-4 border-emerald-400 bg-emerald-50/50 text-emerald-900',
        };
      default:
        return {
          border: 'border-8 border-slate-100 dark:border-slate-800',
          titleText: 'text-slate-900 dark:text-white',
          accentBg: 'bg-slate-50 dark:bg-slate-900',
          accentBorder: 'border-slate-200 dark:border-slate-800',
          selectedBorder: 'border-4 border-slate-400 bg-slate-50',
        };
    }
  };

  const themeColors = getThemeColors(activeCharacter.id);

  // Setup View
  if (!quizState && !isLoading) {
    return (
      <div className="space-y-6">
        
        {/* Glorious Ultimate Quiz Mode Banner from Vibrant Palette Spec */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-[32px] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between border-4 border-white shadow-2xl gap-6">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-5xl rotate-12 shrink-0 select-none">
              🧠
            </div>
            <div>
              <h2 className="text-white font-black text-2xl uppercase tracking-tighter italic">Ultimate Quiz Mode</h2>
              <p className="text-purple-200 font-bold uppercase text-[10px] tracking-widest mt-0.5">Level 24 • Grand Master Explorer</p>
            </div>
          </div>
          <button
            onClick={() => {
              if (setup.topic) {
                handleStartQuiz();
              } else {
                setSetup((prev) => ({ ...prev, topic: PRESET_TOPICS[0].value }));
                // Give small timeout so state sets before starting
                setTimeout(() => handleStartQuiz(), 100);
              }
            }}
            className="bg-yellow-400 hover:bg-yellow-300 text-amber-950 px-8 py-3.5 rounded-2xl font-black text-base shadow-xl border-b-8 border-amber-600 active:border-b-0 active:translate-y-1 uppercase tracking-tight transition-all shrink-0"
          >
            START CHALLENGE 🚀
          </button>
        </div>

        {/* Setup Parameters Container */}
        <div id="quiz-setup-panel" className={`max-w-2xl mx-auto rounded-[32px] p-6 md:p-8 bg-white dark:bg-slate-950 shadow-xl space-y-6 transition-all duration-500 ${themeColors.border}`}>
          <div className="text-center space-y-2">
            <h2 id="quiz-title" className="text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
              Dynamic Trivia & Quiz Mode
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              Select a topic and difficulty. <span className="font-extrabold text-rose-600 dark:text-rose-400">{activeCharacter.name}</span> will dynamically host, quiz, and guide you with detailed explanations!
            </p>
          </div>

          {error && (
            <div className="bg-rose-50 dark:bg-rose-950/20 border-2 border-rose-200 dark:border-rose-900 p-3.5 rounded-2xl flex items-start gap-2.5 text-rose-600 dark:text-rose-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="font-semibold">{error}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* Topic Select */}
            <div className="space-y-2">
              <label id="topic-label" className="block text-[10px] font-black text-rose-900 dark:text-rose-400 uppercase tracking-widest">
                1. Choose a Topic
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {PRESET_TOPICS.map((t) => (
                  <button
                    key={t.value}
                    id={`preset-topic-${t.value.replace(/\s+/g, '-')}`}
                    type="button"
                    onClick={() => setSetup((prev) => ({ ...prev, topic: t.value }))}
                    className={`text-left p-3.5 rounded-2xl text-xs font-black uppercase tracking-tight border-4 transition-all duration-200 ${
                      setup.topic === t.value
                        ? themeColors.selectedBorder
                        : 'bg-white hover:bg-slate-50 border-slate-150 text-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-850 dark:text-slate-300'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
                <button
                  id="custom-topic-toggle"
                  type="button"
                  onClick={() => setSetup((prev) => ({ ...prev, topic: 'custom' }))}
                  className={`text-left p-3.5 rounded-2xl text-xs font-black uppercase tracking-tight border-4 transition-all duration-200 ${
                    setup.topic === 'custom'
                      ? themeColors.selectedBorder
                      : 'bg-white hover:bg-slate-50 border-slate-150 text-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-850 dark:text-slate-300'
                  }`}
                >
                  Custom Topic... ✍️
                </button>
              </div>
            </div>

            {/* Custom Topic Input */}
            {setup.topic === 'custom' && (
              <motion.div
                id="custom-topic-input-container"
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-1.5"
              >
                <label className="block text-xs font-black text-slate-500 uppercase tracking-wider">
                  Type your custom topic:
                </label>
                <input
                  id="custom-topic-input"
                  type="text"
                  placeholder="e.g., Marvel Movies, Ancient Egyptian Mythology, Minecraft..."
                  value={setup.customTopic}
                  onChange={(e) => setSetup((prev) => ({ ...prev, customTopic: e.target.value }))}
                  className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-rose-400 text-slate-800 dark:text-slate-100 font-bold placeholder:text-slate-400"
                />
              </motion.div>
            )}

            {/* Difficulty Selection */}
            <div className="space-y-2">
              <label id="difficulty-label" className="block text-[10px] font-black text-rose-900 dark:text-rose-400 uppercase tracking-widest">
                2. Select Difficulty
              </label>
              <div className="flex gap-2">
                {['easy', 'medium', 'hard'].map((diff) => (
                  <button
                    key={diff}
                    id={`diff-btn-${diff}`}
                    type="button"
                    onClick={() => setSetup((prev) => ({ ...prev, difficulty: diff }))}
                    className={`flex-1 py-3 rounded-2xl text-xs font-black uppercase tracking-widest border-4 transition-all duration-200 ${
                      setup.difficulty === diff
                        ? 'bg-rose-500 border-rose-500 text-white dark:bg-rose-600 dark:border-rose-600'
                        : 'bg-white border-slate-150 hover:bg-slate-50 text-slate-600 dark:bg-slate-900 dark:border-slate-850 dark:text-slate-400'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Start Button styled in robust yellow "Vibrant Palette" mode */}
          <button
            id="generate-quiz-btn"
            onClick={handleStartQuiz}
            className="w-full mt-6 py-4 rounded-2xl flex items-center justify-center gap-2 text-base font-black text-amber-950 bg-yellow-400 hover:bg-yellow-300 border-b-8 border-amber-600 active:border-b-0 active:translate-y-1 uppercase tracking-tight shadow-lg transition-all"
          >
            <Play className="w-5 h-5 fill-current shrink-0" />
            <span>Generate hosted quiz with {activeCharacter.name}</span>
          </button>
        </div>
      </div>
    );
  }

  // Loading View
  if (isLoading) {
    return (
      <div id="quiz-loading-panel" className={`max-w-md mx-auto rounded-[32px] p-8 bg-white dark:bg-slate-950 shadow-xl text-center space-y-6 transition-all duration-500 ${themeColors.border}`}>
        <div className="relative mx-auto w-16 h-16 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-slate-100 dark:border-slate-900" />
          <div className={`absolute inset-0 rounded-full border-4 border-t-current ${activeCharacter.themeText} animate-spin`} />
          <span className="text-3xl select-none">{activeCharacter.avatar.includes(' ') ? activeCharacter.avatar.split(' ')[1] : activeCharacter.avatar}</span>
        </div>

        <div className="space-y-2">
          <h3 className="font-black text-lg text-slate-950 dark:text-slate-200 uppercase tracking-tight">
            Constructing Dynamic Challenge
          </h3>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-black">
            Hosted by {activeCharacter.name}
          </p>
        </div>

        {/* Dynamic prompt loader */}
        <AnimatePresence mode="wait">
          <motion.div
            key={loadingMsgIdx}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.3 }}
            className="text-xs font-bold text-slate-600 dark:text-slate-300 italic min-h-[30px]"
          >
            {LOADING_MESSAGES[activeCharacter.id]?.[loadingMsgIdx]}
          </motion.div>
        </AnimatePresence>

        <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-2 overflow-hidden">
          <motion.div
            initial={{ width: '5%' }}
            animate={{ width: '95%' }}
            transition={{ duration: 8, ease: 'easeOut' }}
            className={`h-full bg-rose-500`}
          />
        </div>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
          Compiling high-quality original questions...
        </p>
      </div>
    );
  }

  // Quiz Gameplay View
  if (quizState && !quizState.isCompleted) {
    const currentQuestion = quizState.questions[quizState.currentQuestionIndex];
    const isSubmitted = quizState.isAnswerSubmitted;
    const progressPercent = ((quizState.currentQuestionIndex + 1) / quizState.questions.length) * 100;

    return (
      <div id="quiz-gameplay-panel" className={`max-w-2xl mx-auto rounded-[32px] bg-white dark:bg-slate-950 shadow-xl overflow-hidden flex flex-col justify-between transition-all duration-500 ${themeColors.border}`}>
        
        {/* Quiz Progress Header */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900/45 border-b border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl select-none">{activeCharacter.avatar.includes(' ') ? activeCharacter.avatar.split(' ')[1] : activeCharacter.avatar}</span>
            <div>
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                Topic: {quizState.topic}
              </span>
              <h4 className="text-xs font-black text-rose-900 dark:text-slate-300 uppercase tracking-tight">
                Hosted by {activeCharacter.name}
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Score: <span className="text-slate-900 dark:text-slate-100 font-extrabold">{quizState.userScore}</span>/{quizState.questions.length}
            </span>
            <span className="text-xs bg-rose-100 text-rose-900 dark:bg-slate-800 dark:text-slate-300 px-3 py-1 rounded-full font-black uppercase tracking-widest">
              Q: {quizState.currentQuestionIndex + 1}/5
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 dark:bg-slate-900 h-2">
          <div
            className="h-full bg-rose-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Question and Options Area */}
        <div className="p-6 md:p-8 space-y-6">
          <div className="space-y-2">
            <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full ${activeCharacter.themeBadge}`}>
              Difficulty: {quizState.difficulty}
            </span>
            <h3 id="quiz-question-text" className="text-lg font-black text-slate-900 dark:text-slate-100 leading-snug">
              {currentQuestion.questionText}
            </h3>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 gap-3">
            {currentQuestion.options.map((option, index) => {
              const isSelected = quizState.selectedOptionIndex === index;
              const isCorrectOption = currentQuestion.correctAnswerIndex === index;
              
              let optionStyle = 'border-4 border-slate-150 bg-white hover:bg-slate-50/50 dark:bg-slate-900 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200';
              
              if (isSelected && !isSubmitted) {
                // Highlight option when selected but not submitted yet
                optionStyle = `border-4 border-rose-400 bg-rose-50/40 text-rose-950 dark:bg-rose-950/25 dark:text-rose-200 font-black`;
              } else if (isSubmitted) {
                if (isCorrectOption) {
                  // Show the correct answer in solid green
                  optionStyle = 'bg-emerald-50 border-4 border-emerald-400 dark:bg-emerald-950/30 dark:border-emerald-800 text-emerald-950 dark:text-emerald-350 font-black';
                } else if (isSelected && !isCorrectOption) {
                  // Show the selected incorrect option in red
                  optionStyle = 'bg-rose-50 border-4 border-rose-400 dark:bg-rose-950/30 dark:border-rose-800 text-rose-950 dark:text-rose-350 font-black';
                } else {
                  optionStyle = 'opacity-40 border-4 border-slate-100 bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500';
                }
              }

              return (
                <button
                  key={index}
                  id={`quiz-option-${index}`}
                  disabled={isSubmitted}
                  onClick={() => handleSelectOption(index)}
                  className={`text-left p-4 rounded-2xl text-sm flex items-center justify-between transition-all duration-150 ${optionStyle}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="text-[10px] font-black uppercase text-slate-500 bg-slate-100 dark:bg-slate-800 w-6 h-6 rounded-full flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="font-bold">{option}</span>
                  </span>

                  {isSubmitted ? (
                    isCorrectOption ? (
                      <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[3]" />
                    ) : isSelected ? (
                      <X className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 stroke-[3]" />
                    ) : null
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Action Area */}
          <AnimatePresence mode="wait">
            {!isSubmitted ? (
              <div className="pt-2 flex justify-end">
                <button
                  id="quiz-submit-btn"
                  onClick={handleSubmitAnswer}
                  disabled={quizState.selectedOptionIndex === null}
                  className={`px-8 py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all duration-200 ${
                    quizState.selectedOptionIndex !== null
                      ? 'bg-rose-500 text-white hover:bg-rose-600 active:scale-95 shadow-md'
                      : 'bg-slate-100 text-slate-450 cursor-not-allowed dark:bg-slate-900 dark:text-slate-600'
                  }`}
                >
                  Submit Answer
                </button>
              </div>
            ) : (
              <motion.div
                id="quiz-explanation-area"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                {/* Voice Commentary Explainer */}
                <div className={`p-4 rounded-2xl border-4 flex gap-3 ${themeColors.accentBg} ${themeColors.accentBorder}`}>
                  <span className="text-4xl shrink-0 mt-0.5 select-none">{activeCharacter.avatar.includes(' ') ? activeCharacter.avatar.split(' ')[1] : activeCharacter.avatar}</span>
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-rose-900 dark:text-rose-400">
                      {activeCharacter.name}'s Commentary ⚡:
                    </span>
                    <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200 font-bold whitespace-pre-line">
                      {currentQuestion.explanation}
                    </p>
                  </div>
                </div>

                {/* Next Question Control */}
                <div className="flex justify-end pt-2">
                  <button
                    id="quiz-next-btn"
                    onClick={handleNextQuestion}
                    className="px-8 py-3.5 rounded-2xl bg-yellow-400 hover:bg-yellow-300 text-amber-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 active:scale-95 transition-all duration-150 border-b-4 border-amber-600 shadow-md"
                  >
                    <span>
                      {quizState.currentQuestionIndex === quizState.questions.length - 1
                        ? 'Finish Quiz'
                        : 'Next Question'}
                    </span>
                    <ArrowRight className="w-4 h-4 stroke-[3]" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // Quiz Completion View
  if (quizState && quizState.isCompleted) {
    const totalQuestions = quizState.questions.length;
    const rating = getPerformanceRating(quizState.userScore, totalQuestions);

    return (
      <div id="quiz-completed-panel" className={`max-w-md mx-auto rounded-[32px] p-6 md:p-8 bg-white dark:bg-slate-950 shadow-xl text-center space-y-6 transition-all duration-500 ${themeColors.border}`}>
        <div className="mx-auto w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-800 dark:text-slate-200">
          <Award className="w-8 h-8 text-amber-500" />
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
            Challenge Completed
          </span>
          <h2 id="quiz-final-topic" className="text-lg font-black text-slate-900 dark:text-slate-100 italic">
            "{quizState.topic}"
          </h2>
          <h3 id="quiz-performance-title" className="text-xl font-black uppercase text-rose-900 dark:text-white mt-1">
            {rating.title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">
            {rating.desc}
          </p>
        </div>

        {/* Score Block */}
        <div className="bg-amber-50 dark:bg-slate-900 p-4 rounded-3xl border-4 border-amber-200 dark:border-slate-850 inline-block px-8 shadow-sm">
          <span className="text-[10px] font-black text-amber-900 uppercase tracking-widest block">
            Your Score
          </span>
          <span className="text-4xl font-black text-amber-950 dark:text-white">
            {quizState.userScore}
          </span>
          <span className="text-lg font-black text-amber-800">
            {' '}/{' '}{totalQuestions}
          </span>
        </div>

        {/* AI Host final appraisal */}
        <div className={`p-4 rounded-2xl border-4 text-left flex gap-3 ${themeColors.accentBg} ${themeColors.accentBorder}`}>
          <span className="text-4xl shrink-0 mt-1 select-none">{activeCharacter.avatar.includes(' ') ? activeCharacter.avatar.split(' ')[1] : activeCharacter.avatar}</span>
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-rose-900 dark:text-rose-400">
              {activeCharacter.name}'s Evaluation:
            </span>
            <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200 font-bold">
              {quizState.userScore === 5 ? (
                `Magnificent work! You masterfully crushed every single trivia code I threw at you. You are truly an elite scholar, worthy of the highest praise! Nya/Saber/Amazing! ✨`
              ) : quizState.userScore >= 3 ? (
                `A solid victory! You completed this challenge successfully. Your foundations are incredibly strong, and your dedication is beautiful. A few minor points to brush up, but highly commendable! 🎓`
              ) : (
                `A valuable learning sequence! Do not be discouraged—the path of knowledge is paved with mistakes. Every incorrect response is an opportunity to compile better algorithms and gain ultimate wisdom! Let's try again! 💪`
              )}
            </p>
          </div>
        </div>

        {/* Reset Buttons */}
        <div className="flex flex-col gap-2 pt-2">
          <button
            id="quiz-retry-btn"
            onClick={handleStartQuiz}
            className="w-full py-3.5 rounded-2xl text-amber-950 bg-yellow-400 hover:bg-yellow-300 border-b-4 border-amber-600 font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-all duration-150"
          >
            <RefreshCw className="w-4 h-4 stroke-[3]" />
            <span>Retry same quiz</span>
          </button>
          <button
            id="quiz-new-topic-btn"
            onClick={handleResetQuiz}
            className="w-full py-3.5 rounded-2xl border-4 border-slate-150 hover:bg-slate-50 text-slate-700 font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-all duration-150 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            <span>Choose a new topic</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
}
