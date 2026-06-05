import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { getPendingVerifications } from '../../lib/services/verificationService';
import { AdminVerificationCard } from '../../components/verification/AdminVerificationCard';
import { useAuth } from '../../hooks/useAuth';
import type { Profile, VerificationRequest } from '../../types';

export default function AdminVerificationsScreen(): React.ReactElement {
  const { userId } = useAuth();
  const [rows, setRows] = useState<(VerificationRequest & { seller: Profile })[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await getPendingVerifications();
      setRows(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (!userId) {
    return (
      <SafeScreen>
        <Text className="text-textMuted px-4 pt-6">Unauthorized</Text>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void load();
            }}
            tintColor="#00FFFF"
          />
        }
      >
        <View className="px-4 pt-4 pb-10">
          <Text className="text-text text-2xl font-bold">Pending requests</Text>
          {error ? <Text className="text-error mt-2">{error}</Text> : null}
          {rows.length === 0 ? <Text className="text-textMuted mt-6">No pending requests.</Text> : null}
          {rows.map((r) => (
            <AdminVerificationCard key={r.id} row={r} adminId={userId} onChanged={() => void load()} />
          ))}
        </View>
      </ScrollView>
    </SafeScreen>
  );
}
