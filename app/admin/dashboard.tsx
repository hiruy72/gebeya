import { useCallback, useEffect, useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { getAdminDashboardStats } from '../../lib/services/adminService';
import type { AdminDashboardStats } from '../../types';

export default function AdminDashboardScreen(): React.ReactElement {
  const router = useRouter();
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const s = await getAdminDashboardStats();
      setStats(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load stats');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (!stats) {
    return (
      <SafeScreen>
        <Text className="text-textMuted px-4 pt-6">{error ?? 'Loading…'}</Text>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen>
      <View className="px-4 pt-4">
        <Text className="text-text text-2xl font-bold">Overview</Text>
        <View className="flex-row flex-wrap gap-3 mt-4">
          <StatCard label="Total users" value={stats.totalUsers} />
          <StatCard label="Sellers" value={stats.totalSellers} />
          <StatCard label="Verified sellers" value={stats.verifiedSellers} />
          <StatCard label="Pending verifications" value={stats.pendingVerifications} highlight={stats.pendingVerifications > 0} />
          <StatCard label="Posts today" value={stats.postsToday} />
        </View>
        <View className="mt-6">
          <Pressable onPress={() => router.push('/admin/verifications')} className="rounded-xl bg-cyanSubtle border border-cyan py-4 items-center">
            <Text className="text-cyan font-semibold">Review Verifications</Text>
          </Pressable>
        </View>
      </View>
    </SafeScreen>
  );
}

function StatCard(props: { label: string; value: number; highlight?: boolean }): React.ReactElement {
  return (
    <View className={`w-[48%] rounded-2xl border p-4 ${props.highlight ? 'border-warning bg-warningSubtle' : 'border-border bg-card'}`}>
      <Text className="text-textMuted text-xs">{props.label}</Text>
      <Text className="text-text text-3xl font-bold mt-2">{props.value}</Text>
    </View>
  );
}
