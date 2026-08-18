'use client';
import React, { useState } from 'react';
import { Mic, MicOff, Volume2, Loader2 } from 'lucide-react';

interface VoiceReflectionPlayerProps {
  onTranscribe: (text: string) => void;
}

export const VoiceReflectionPlayer: React.FC<VoiceReflectionPlayerProps> = ({ onTranscribe }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleRecording = async () => {
    if (isRecording) {
      setIsRecording(false);
      setLoading(true);
      // Simulate calling voice-service Whisper STT endpoint
      setTimeout(() => {
        setLoading(false);
        onTranscribe("I am taking a slow deep breath and releasing the weight on my shoulders today.");
      }, 1500);
    } else {
      setIsRecording(true);
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        type="button"
        onClick={toggleRecording}
        disabled={loading}
        className={`p-3 rounded-full border transition-all ${
          isRecording
            ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 animate-pulse'
            : 'glass text-purple-300 border-white/10 hover:bg-white/10'
        }`}
        title={isRecording ? 'Stop Recording' : 'Voice Reflection (Whisper STT)'}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : isRecording ? (
          <MicOff className="w-4 h-4" />
        ) : (
          <Mic className="w-4 h-4" />
        )}
      </button>
    </div>
  );
};
