import { create } from 'zustand';
import type { FeedTabKey } from '../types';

interface FeedStoreState {
  activeTab: FeedTabKey;
  setActiveTab: (tab: FeedTabKey) => void;
}

export const useFeedStore = create<FeedStoreState>((set) => ({
  activeTab: 'forYou',
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
