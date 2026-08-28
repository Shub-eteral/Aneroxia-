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
        className={`p-3 rounded-full border transition-all shadow-sm ${
          isRecording
            ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
            : 'glass text-sage-700 border-sage-200 hover:bg-sage-50'
        }`}
        title={isRecording ? 'Stop Recording' : 'Voice Reflection (Whisper STT)'}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin text-sage-600" />
        ) : isRecording ? (
          <MicOff className="w-4 h-4" />
        ) : (
          <Mic className="w-4 h-4" />
        )}
      </button>
    </div>
  );
};
