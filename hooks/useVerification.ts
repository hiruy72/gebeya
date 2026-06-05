import { useCallback, useEffect, useState } from 'react';
import type { VerificationRequest, VerificationStatus } from '../types';
import {
  getLatestVerificationRequestForSeller,
} from '../lib/services/verificationService';
import { getSellerProfile } from '../lib/services/sellerService';
import { supabase } from '../lib/supabase';

export function useVerification(sellerId: string | null): {
  status: VerificationStatus | null;
  latest: VerificationRequest | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
} {
  const [status, setStatus] = useState<VerificationStatus | null>(null);
  const [latest, setLatest] = useState<VerificationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!sellerId) {
      setStatus(null);
      setLatest(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const profile = await getSellerProfile(sellerId);
      setStatus(profile?.verification_status ?? null);
      const req = await getLatestVerificationRequestForSeller(sellerId);
      setLatest(req);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load verification');
    } finally {
      setLoading(false);
    }
  }, [sellerId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const listen = useCallback(() => {
    if (!sellerId) return () => undefined;
    const ch = supabase
      .channel(`profile-${sellerId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles', filter: `id=eq.${sellerId}` },
        () => {
          void reload();
        }
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(ch);
    };
  }, [reload, sellerId]);

  useEffect(() => listen(), [listen]);

  return { status, latest, loading, error, reload };
}
