import { Text, View } from 'react-native';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { useAuth } from '../../hooks/useAuth';
import { useVerification } from '../../hooks/useVerification';
import { VerificationStatusPanel } from '../../components/verification/VerificationStatus';
import { Button } from '../../components/ui/Button';
import { useRouter } from 'expo-router';

export default function VerificationStatusScreen(): React.ReactElement {
  const { userId, profile, refreshProfile } = useAuth();
  const { latest, reload } = useVerification(userId);
  const router = useRouter();
  if (!profile || !userId) {
    return (
      <SafeScreen>
        <Text className="text-textMuted px-4 pt-6">Loading…</Text>
      </SafeScreen>
    );
  }
  return (
    <SafeScreen>
      <View className="px-4 pt-4">
        <Text className="text-text text-2xl font-bold">Verification status</Text>
        <VerificationStatusPanel status={profile.verification_status} latest={latest} />
        {profile.verification_status === 'rejected' && profile.verification_rejection_reason ? (
          <View className="mt-4 p-3 rounded-xl border border-border bg-surface">
            <Text className="text-textMuted text-sm">Reason</Text>
            <Text className="text-text mt-1">{profile.verification_rejection_reason}</Text>
          </View>
        ) : null}
        <View className="mt-6">
          <Button title="Refresh" variant="outline" onPress={async () => {
            await refreshProfile();
            await reload();
          }} />
        </View>
        {profile.verification_status === 'rejected' ? (
          <View className="mt-3">
            <Button title="Reapply" onPress={() => router.push('/verification/apply')} />
          </View>
        ) : null}
      </View>
    </SafeScreen>
  );
}
