import { create } from 'zustand';
import type { Profile } from '../types';
import { supabase } from '../lib/supabase';
import { getSellerProfile } from '../lib/services/sellerService';

interface AuthStore {
  userId: string | null;
  profile: Profile | null;
  initialized: boolean;
  setSession: (userId: string | null) => void;
  loadProfile: () => Promise<void>;
  setProfile: (p: Profile | null) => void;
  signOut: () => Promise<void>;
  markInitialized: () => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  userId: null,
  profile: null,
  initialized: false,
  setSession: (userId) => set({ userId }),
  loadProfile: async () => {
    const uid = get().userId;
    if (!uid) {
      set({ profile: null });
      return;
    }
    const p = await getSellerProfile(uid);
    set({ profile: p });
  },
  setProfile: (p) => set({ profile: p }),
  signOut: async () => {
    await supabase.auth.signOut();
    set({ userId: null, profile: null });
  },
  markInitialized: () => set({ initialized: true }),
}));
