import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Paintbrush, Sparkles, Download, RefreshCw, Sliders, Image, AlertCircle, Info, ExternalLink } from 'lucide-react';
import { AICharacter } from '../types';

interface ImagePanelProps {
  activeCharacter: AICharacter;
}

const ASPECT_RATIOS = [
  { value: '1:1', label: '1:1 Square', icon: '⏹️' },
  { value: '4:3', label: '4:3 Card', icon: '🖼️' },
  { value: '16:9', label: '16:9 Panoramic', icon: '📺' },
  { value: '3:4', label: '3:4 Portrait', icon: '📱' }
];

const PRESETS: Record<string, string[]> = {
  neko: [
    "A cute sleeping baby fox with cherry blossoms 🌸",
    "A colorful magical dessert shop in Tokyo 🍰",
    "A fluffy kitten wearing a tiny wizard hat under a rainbow 🐱"
  ],
  kuma: [
    "A majestic crane flying across a red sun over misty mountains 🌄",
    "A stoic samurai warrior guarding an ancient temple gate ⚔️",
    "A tranquil bamboo forest with a single glowing stone lantern 🎋"
  ],
  usagi: [
    "A futuristic neon bunny riding a rocket through a colorful nebula 🚀",
    "A cyberpunk city street at night with glowing holographic advertisements 🏙️",
    "A high-tech laboratory with neon liquids and stellar star maps 🧪"
  ],
  ryu: [
    "An ancient golden dragon soaring through majestic golden clouds 🐉",
    "A mythical floating castle surrounded by waterfalls and rainbows 🏰",
    "An ethereal phoenix bird rising from golden mystical flames 🔥"
  ],
  shiba: [
    "A cool cyberpunk Shiba Inu dog wearing glowing neon sunglasses 🐶",
    "A retro 16-bit pixel art cozy room with computer screens and rain outside 💻",
    "A cybernetic digital network core with glowing streams of code ⚡"
  ]
};

export default function ImagePanel({ activeCharacter }: ImagePanelProps) {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedImg, setGeneratedImg] = useState<{ base64: string; enhancedPrompt: string } | null>(null);

  const handleGenerate = async (textToGenerate: string) => {
    if (!textToGenerate.trim() || isGenerating) return;

    setIsGenerating(true);
    setError(null);
    setGeneratedImg(null);

    try {
      const response = await fetch('/api/image/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: textToGenerate,
          aiId: activeCharacter.id,
          aspectRatio: aspectRatio
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'The art scroll could not be painted.');
      }

      const data = await response.json();
      setGeneratedImg({
        base64: data.base64,
        enhancedPrompt: data.enhancedPrompt
      });
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'The painting canvas was interrupted. Please try again!');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImg) return;
    const link = document.createElement('a');
    link.href = `data:image/jpeg;base64,${generatedImg.base64}`;
    link.download = `animai-hub-${activeCharacter.id}-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getLoadingMessage = (id: string) => {
    switch (id) {
      case 'neko': return "Preparing my colorful pastel set and dusting off the brushes, Nya~ 🐾🌸";
      case 'kuma': return "Grinding the sacred ink stone with absolute martial concentration... ⚔️🎋";
      case 'usagi': return "Compiling vector canvas structures at hyperspeed velocity! 🐰🚀";
      case 'ryu': return "Unrolling the eternal parchment scrolls and invoking ancestral light... 🐉✨";
      case 'shiba': return "Initializing cyberpunk rendering pipeline... Compiling art modules! 🐶💻";
      default: return "The AI Sensei is painting your vision...";
    }
  };

  const getPanelTheme = (id: string) => {
    switch (id) {
      case 'neko':
        return {
          accentBtn: 'bg-rose-500 hover:bg-rose-600 border-rose-400 text-white shadow-rose-500/20',
          containerBorder: 'border-8 border-rose-100 dark:border-rose-950/40',
          focusRing: 'focus:border-rose-400 focus:ring-rose-200',
          badge: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200'
        };
      case 'kuma':
        return {
          accentBtn: 'bg-amber-500 hover:bg-amber-600 border-amber-400 text-slate-900 shadow-amber-500/20',
          containerBorder: 'border-8 border-amber-100 dark:border-amber-950/40',
          focusRing: 'focus:border-amber-400 focus:ring-amber-200',
          badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
        };
      case 'usagi':
        return {
          accentBtn: 'bg-cyan-500 hover:bg-cyan-600 border-cyan-400 text-white shadow-cyan-500/20',
          containerBorder: 'border-8 border-cyan-100 dark:border-cyan-950/40',
          focusRing: 'focus:border-cyan-400 focus:ring-cyan-200',
          badge: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-200'
        };
      case 'ryu':
        return {
          accentBtn: 'bg-indigo-600 hover:bg-indigo-700 border-indigo-500 text-white shadow-indigo-600/20',
          containerBorder: 'border-8 border-indigo-100 dark:border-indigo-950/40',
          focusRing: 'focus:border-indigo-400 focus:ring-indigo-200',
          badge: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200'
        };
      case 'shiba':
        return {
          accentBtn: 'bg-emerald-600 hover:bg-emerald-750 border-emerald-500 text-white shadow-emerald-600/20',
          containerBorder: 'border-8 border-emerald-100 dark:border-emerald-950/40',
          focusRing: 'focus:border-emerald-400 focus:ring-emerald-200',
          badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
        };
      default:
        return {
          accentBtn: 'bg-slate-850 hover:bg-slate-900 border-slate-700 text-white',
          containerBorder: 'border-8 border-slate-100 dark:border-slate-850',
          focusRing: 'focus:border-slate-400 focus:ring-slate-200',
          badge: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
        };
    }
  };

  const currentTheme = getPanelTheme(activeCharacter.id);

  return (
    <div id="image-panel-container" className={`grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[580px] rounded-[32px] overflow-hidden bg-slate-50/50 dark:bg-slate-900/30 shadow-xl transition-all duration-500 ${currentTheme.containerBorder} p-6 relative`}>
      
      {/* Dynamic background lighting */}
      <div className="absolute top-3 right-3 bg-rose-500 text-white text-[10px] font-black px-3.5 py-1 rounded-full shadow-md uppercase tracking-tight z-20 flex items-center gap-1">
        <Sparkles className="w-3 h-3 animate-spin" />
        <span>Imagen 3 Enabled ⚡</span>
      </div>

      {/* Control Panel: Column 1 */}
      <div id="image-controls-section" className="lg:col-span-5 flex flex-col justify-between space-y-6 bg-white dark:bg-slate-950 p-6 rounded-[24px] border border-slate-100 dark:border-slate-850/60 shadow-inner z-10">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="text-4xl filter drop-shadow-md">{activeCharacter.avatar.includes(' ') ? activeCharacter.avatar.split(' ')[1] : activeCharacter.avatar}</span>
            <div>
              <h3 className="font-black text-slate-950 dark:text-white leading-tight uppercase tracking-tight text-sm">
                {activeCharacter.name}'s Atelier
              </h3>
              <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full ${currentTheme.badge}`}>
                Artistic Style
              </span>
            </div>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1.5 bg-amber-50/60 dark:bg-slate-900 p-3.5 rounded-2xl border-2 border-amber-100 dark:border-slate-800">
            <span className="font-black uppercase tracking-wider block text-rose-900 dark:text-slate-300 flex items-center gap-1">
              <Paintbrush className="w-3.5 h-3.5" /> Hand-drawn Persona:
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-300 leading-relaxed block">
              {activeCharacter.name} wraps your prompts in custom stylized details automatically!
            </span>
          </div>

          {/* Prompt Entry Input */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-rose-900 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" /> 1. Describe Your Masterpiece
            </label>
            <textarea
              id="image-prompt-textarea"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. A futuristic flying city with giant golden trees and glass bridges..."
              disabled={isGenerating}
              className={`w-full h-24 p-4 text-xs bg-slate-50/50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none ${currentTheme.focusRing} focus:ring-4 transition-all duration-200 disabled:opacity-50 text-slate-800 dark:text-slate-100 font-bold placeholder:text-slate-450 resize-none`}
            />
          </div>

          {/* Aspect Ratios Selection */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-rose-900 dark:text-slate-400 uppercase tracking-widest block">
              2. Aspect Ratio Selection
            </label>
            <div className="grid grid-cols-2 gap-2">
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio.value}
                  id={`ratio-btn-${ratio.value.replace(':', '-')}`}
                  onClick={() => setAspectRatio(ratio.value)}
                  disabled={isGenerating}
                  className={`flex items-center justify-center gap-2 py-2.5 border-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 ${
                    aspectRatio === ratio.value
                      ? 'bg-rose-50 border-rose-400 text-rose-600 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-450 scale-102 shadow-sm'
                      : 'bg-white border-slate-100 text-slate-500 hover:text-slate-700 hover:border-slate-200 dark:bg-slate-900 dark:border-slate-800/80 dark:hover:border-slate-700'
                  }`}
                >
                  <span className="text-sm">{ratio.icon}</span>
                  <span>{ratio.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Suggestions Presets based on character */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-rose-900 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Try Quick Presets
            </label>
            <div className="flex flex-col gap-1.5 max-h-[140px] overflow-y-auto pr-1">
              {PRESETS[activeCharacter.id]?.map((preset, idx) => (
                <button
                  key={idx}
                  id={`preset-btn-${idx}`}
                  onClick={() => setPrompt(preset)}
                  disabled={isGenerating}
                  className="text-left text-[11px] font-bold text-slate-700 dark:text-slate-300 bg-slate-50/60 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800/60 p-2 rounded-xl border-2 border-slate-100/60 dark:border-slate-800/40 transition-all duration-150 disabled:opacity-50 hover:border-slate-250 shadow-inner"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          id="generate-image-btn"
          onClick={() => handleGenerate(prompt)}
          disabled={!prompt.trim() || isGenerating}
          className={`w-full py-4 rounded-2xl flex items-center justify-center gap-2 text-xs font-black uppercase tracking-wider transition-all duration-200 border-4 ${
            prompt.trim() && !isGenerating
              ? `${currentTheme.accentBtn} active:scale-98 hover:scale-101 shadow-lg`
              : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 cursor-not-allowed'
          }`}
        >
          <Paintbrush className="w-4 h-4" />
          <span>{isGenerating ? "Sensei is Painting..." : "Paint & Draw Vision 🎨"}</span>
        </button>
      </div>

      {/* Canvas Frame / Output section: Column 2 */}
      <div id="image-canvas-section" className="lg:col-span-7 bg-white dark:bg-slate-950 p-6 rounded-[24px] border border-slate-100 dark:border-slate-850/60 flex flex-col justify-center items-center min-h-[460px] relative z-10 shadow-lg">
        <AnimatePresence mode="wait">
          {/* Default blank placeholder */}
          {!isGenerating && !generatedImg && !error && (
            <motion.div
              key="blank"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center text-center max-w-sm space-y-4"
            >
              <div className="w-20 h-20 bg-rose-50 dark:bg-rose-950/20 rounded-full flex items-center justify-center text-rose-500 shadow-inner border-2 border-rose-100 dark:border-rose-900/30">
                <Image className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-tight text-sm">Empty Canvas</h4>
                <p className="text-xs text-slate-550 dark:text-slate-400 mt-1.5 font-semibold leading-relaxed">
                  Enter a creative description on the left side, or choose one of the quick presets, and let {activeCharacter.name} bring it to life!
                </p>
              </div>
            </motion.div>
          )}

          {/* Loading indicator with bouncy animations */}
          {isGenerating && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center text-center p-8 space-y-6 max-w-md"
            >
              {/* Painting animation */}
              <div className="relative">
                <div className="w-24 h-24 rounded-[32px] bg-gradient-to-tr from-rose-500 to-amber-400 animate-spin flex items-center justify-center" style={{ animationDuration: '3s' }} />
                <div className="absolute inset-2 rounded-[24px] bg-white dark:bg-slate-950 flex items-center justify-center text-4xl shadow-inner animate-pulse">
                  🎨
                </div>
              </div>
              <div className="space-y-3">
                <span className="text-xs font-black uppercase tracking-widest text-slate-950 dark:text-white block animate-bounce">
                  Sensei is drawing...
                </span>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400 leading-relaxed italic bg-slate-50 dark:bg-slate-900 p-3.5 rounded-2xl border-2 border-slate-100 dark:border-slate-800">
                  "{getLoadingMessage(activeCharacter.id)}"
                </p>
              </div>
            </motion.div>
          )}

          {/* Error Banner */}
          {error && !isGenerating && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-rose-50 dark:bg-rose-950/20 border-2 border-rose-200 dark:border-rose-900 p-6 rounded-2xl flex flex-col items-center text-center max-w-sm space-y-4"
            >
              <div className="w-12 h-12 bg-rose-100 dark:bg-rose-900/40 rounded-full flex items-center justify-center text-rose-600 dark:text-rose-450 shadow-md">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <span className="font-black uppercase tracking-widest text-sm text-rose-900 dark:text-rose-400 block">Artistic block</span>
                <p className="font-bold text-slate-700 dark:text-slate-300 text-xs mt-1.5 leading-relaxed">{error}</p>
              </div>
              <button
                id="retry-art-btn"
                onClick={() => handleGenerate(prompt)}
                className="flex items-center gap-2 px-5 py-2.5 bg-rose-500 text-white rounded-xl text-xs font-black uppercase tracking-wider hover:bg-rose-600 active:scale-95 transition-all shadow-md shadow-rose-500/10"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry painting
              </button>
            </motion.div>
          )}

          {/* Generated Image Result Card */}
          {generatedImg && !isGenerating && !error && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full flex flex-col justify-between space-y-4"
            >
              {/* Responsive Image Box */}
              <div className="relative flex-1 rounded-[20px] overflow-hidden border-4 border-slate-100 dark:border-slate-800 bg-slate-50/50 flex items-center justify-center max-h-[380px] shadow-md group">
                <img
                  src={`data:image/jpeg;base64,${generatedImg.base64}`}
                  alt={prompt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain max-h-[360px] rounded-lg select-none"
                />
                
                {/* Floating aspect ratio label */}
                <span className="absolute bottom-3 left-3 bg-slate-950/70 text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full backdrop-blur-sm shadow-md">
                  Ratio {aspectRatio}
                </span>

                {/* Hover overlay quick action */}
                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3">
                  <button
                    id="hover-dl-btn"
                    onClick={handleDownload}
                    className="p-3.5 bg-white text-slate-900 rounded-full hover:scale-110 active:scale-90 transition-transform shadow-lg"
                    title="Download Artwork"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                  <a
                    href={`data:image/jpeg;base64,${generatedImg.base64}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3.5 bg-rose-500 text-white rounded-full hover:scale-110 active:scale-90 transition-transform shadow-lg"
                    title="Open in New Tab"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </a>
                </div>
              </div>

              {/* Enhanced Prompt Details Accordion-like text */}
              <div className="space-y-3">
                <div className="bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800/80 rounded-2xl p-4 text-xs">
                  <span className="font-black text-rose-950 dark:text-slate-200 uppercase tracking-widest flex items-center gap-1 mb-1.5">
                    <Info className="w-3.5 h-3.5 text-rose-500" /> Style Enhancement applied by Sensei:
                  </span>
                  <p className="font-semibold text-slate-650 dark:text-slate-350 italic leading-relaxed">
                    "{generatedImg.enhancedPrompt}"
                  </p>
                </div>

                {/* Footer options */}
                <div className="flex gap-3">
                  <button
                    id="save-art-btn"
                    onClick={handleDownload}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-rose-500 text-white rounded-xl text-xs font-black uppercase tracking-wider hover:bg-rose-600 active:scale-95 transition-all shadow-md shadow-rose-500/10"
                  >
                    <Download className="w-3.5 h-3.5" /> Save Artwork
                  </button>
                  <button
                    id="draw-again-btn"
                    onClick={() => handleGenerate(prompt)}
                    className="flex items-center gap-2 px-5 py-3 border-2 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-black uppercase tracking-wider active:scale-95 transition-all"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Re-Draw
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
