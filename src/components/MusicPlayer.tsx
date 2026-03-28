import { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";
import { Music, Play, Pause, RefreshCw, Volume2, VolumeX, Key } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const PROMPTS = [
  "Cozy cafe jazz background music with light piano and acoustic bass, very relaxing.",
  "Lofi hip hop beats for a rainy day in a library, chill and atmospheric.",
  "Sophisticated classical piano solo, elegant and intellectual.",
  "Ambient acoustic guitar with soft cafe background noise, warm and inviting.",
  "Smooth bossa nova for a sunny afternoon chess match."
];

export function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.3);
  const [isMuted, setIsMuted] = useState(false);
  const [hasKey, setHasKey] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const checkKey = async () => {
      if (typeof window !== 'undefined' && (window as any).aistudio?.hasSelectedApiKey) {
        const selected = await (window as any).aistudio.hasSelectedApiKey();
        setHasKey(selected);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    if (typeof window !== 'undefined' && (window as any).aistudio?.openSelectKey) {
      await (window as any).aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  const generateMusic = async () => {
    if (!hasKey) {
      handleSelectKey();
      return;
    }

    setIsGenerating(true);
    setIsPlaying(false);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = PROMPTS[Math.floor(Math.random() * PROMPTS.length)];
      
      const response = await ai.models.generateContentStream({
        model: "lyria-3-pro-preview",
        contents: prompt,
        config: {
          responseModalities: [Modality.AUDIO],
        }
      });

      let audioBase64 = "";
      let mimeType = "audio/wav";

      for await (const chunk of response) {
        const parts = chunk.candidates?.[0]?.content?.parts;
        if (!parts) continue;
        for (const part of parts) {
          if (part.inlineData?.data) {
            if (!audioBase64 && part.inlineData.mimeType) {
              mimeType = part.inlineData.mimeType;
            }
            audioBase64 += part.inlineData.data;
          }
        }
      }

      const binary = atob(audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mimeType });
      const url = URL.createObjectURL(blob);
      
      setAudioUrl(url);
      setIsPlaying(true);
    } catch (error) {
      console.error("Failed to generate music:", error);
      // Fallback or retry logic if needed
      if (error instanceof Error && error.message.includes("Requested entity was not found")) {
        setHasKey(false);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const togglePlay = () => {
    if (!audioUrl) {
      generateMusic();
      return;
    }
    
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  return (
    <div className="flex items-center gap-3 bg-white/5 backdrop-blur-md border border-white/10 p-2 px-4 rounded-full">
      <audio 
        ref={audioRef} 
        src={audioUrl || undefined} 
        loop 
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {!hasKey ? (
        <button 
          onClick={handleSelectKey}
          className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-amber-500 hover:text-amber-400 transition-colors"
        >
          <Key size={14} />
          Connect Music
        </button>
      ) : (
        <>
          <button 
            onClick={togglePlay}
            disabled={isGenerating}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all active:scale-95 disabled:opacity-50"
          >
            {isGenerating ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : isPlaying ? (
              <Pause size={16} />
            ) : (
              <Play size={16} />
            )}
          </button>

          <div className="flex flex-col">
            <span className="text-[8px] font-bold text-white/40 uppercase tracking-widest">
              {isGenerating ? "Generating..." : isPlaying ? "Now Playing" : "Music Paused"}
            </span>
            <span className="text-[10px] font-medium text-white/80 truncate max-w-[100px]">
              {audioUrl ? "Cafe Ambience" : "No Music Loaded"}
            </span>
          </div>

          <div className="flex items-center gap-2 ml-2 border-l border-white/10 pl-2">
            <button onClick={() => setIsMuted(!isMuted)} className="text-white/60 hover:text-white transition-colors">
              {isMuted || volume === 0 ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01" 
              value={volume} 
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-16 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
          </div>

          <button 
            onClick={generateMusic}
            disabled={isGenerating}
            className="p-2 text-white/40 hover:text-white transition-colors"
            title="Generate New Track"
          >
            <RefreshCw size={14} className={isGenerating ? "animate-spin" : ""} />
          </button>
        </>
      )}
    </div>
  );
}
