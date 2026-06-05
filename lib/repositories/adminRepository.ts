import type { AdminDashboardStats } from '../../types';
import { supabase } from '../supabase';

export async function getDashboardStats(): Promise<AdminDashboardStats> {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const [u, s, v, p, pt] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('is_seller', true),
    supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('verification_status', 'verified'),
    supabase
      .from('verification_requests')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending'),
    supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', todayStart.toISOString()),
  ]);
  if (u.error) throw u.error;
  if (s.error) throw s.error;
  if (v.error) throw v.error;
  if (p.error) throw p.error;
  if (pt.error) throw pt.error;
  return {
    totalUsers: u.count ?? 0,
    totalSellers: s.count ?? 0,
    verifiedSellers: v.count ?? 0,
    pendingVerifications: p.count ?? 0,
    postsToday: pt.count ?? 0,
  };
}
