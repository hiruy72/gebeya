import { useCallback, useEffect } from 'react';
import type { Profile } from '../types';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import { registerForPushNotificationsAsync, saveExpoPushTokenToProfile } from '../lib/notifications';

export function useAuth(): {
  userId: string | null;
  profile: Profile | null;
  initialized: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
} {
  const userId = useAuthStore((s) => s.userId);
  const profile = useAuthStore((s) => s.profile);
  const initialized = useAuthStore((s) => s.initialized);
  const setSession = useAuthStore((s) => s.setSession);
  const loadProfile = useAuthStore((s) => s.loadProfile);
  const markInitialized = useAuthStore((s) => s.markInitialized);
  const signOut = useAuthStore((s) => s.signOut);

  const refreshProfile = useCallback(async () => {
    await loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      setSession(data.session?.user.id ?? null);
      await loadProfile();
      markInitialized();
    })();
    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session?.user.id ?? null);
      await loadProfile();
      const uid = session?.user.id;
      if (uid) {
        try {
          const token = await registerForPushNotificationsAsync();
          await saveExpoPushTokenToProfile(uid, token);
        } catch {
          /* push optional */
        }
      }
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile, markInitialized, setSession]);

  return { userId, profile, initialized, refreshProfile, signOut };
}
