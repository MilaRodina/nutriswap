
export enum Tab {
  List = 'LIST',
  Progress = 'PROGRESS',
  Profile = 'PROFILE'
}

export type NutritionalGoal = 'PROTEIN' | 'LOW_FAT' | 'LOW_CALORIE' | 'GENERAL';

export interface ProductItem {
  id: string;
  name: string;
  isBought: boolean;
  isHealthySwap: boolean;
  originalName?: string;
  category?: string; // e.g., 'Dairy', 'Bakery'
  emoji?: string;
}

export interface SwapOption {
  name: string;
  reason: string;
  emoji: string;
  healthFacts: string[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  dateUnlocked?: string;
}

export interface UserStats {
  totalSwaps: number;
  currentStreak: number;
  healthScore: number; // 0 to 100
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isSwapProposal?: boolean;
  swapData?: SwapOption;
}

export interface PlateAnalysis {
  score: number;
  advice: string;
  missingCategory: string | null;
  distribution: {
    name: string;
    value: number;
    color: string;
  }[];
}
