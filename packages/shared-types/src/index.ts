export interface User {
  id: string;
  email?: string;
  anonymousId?: string;
  isAnonymous: boolean;
  isVerified: boolean;
  createdAt: string;
}

export interface EmotionalProfile {
  userId: string;
  preferredName: string;
  timezone: string;
  languages: string[];
  communicationStyle: 'gentle' | 'direct' | 'poetic' | 'analytical';
  reflectionStyle: 'structured' | 'free-form' | 'visual' | 'voice';
  goals: string[];
}

export type HealingEnvironment = 
  | 'forest' | 'rain' | 'ocean' | 'mountain'
  | 'japanese-garden' | 'temple' | 'snow'
  | 'night-sky' | 'monastery' | 'campfire'
  | 'library' | 'sunrise' | 'sunset';

export interface MoodLog {
  id: string;
  userId: string;
  mood: number;
  emotions: string[];
  note?: string;
  loggedAt: string;
}

export interface JournalEntry {
  id: string;
  userId: string;
  title?: string;
  content: string;
  mood?: number;
  emotions?: string[];
  isVoice: boolean;
  aiReflection?: string;
  createdAt: string;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}