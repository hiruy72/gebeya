import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { VerificationRequest, VerificationStatus } from '../../types';
import { formatRelativeTime } from '../../lib/utils';
import { Button } from '../ui/Button';
import { useRouter } from 'expo-router';

export function VerificationStatusPanel(props: {
  status: VerificationStatus;
  latest: VerificationRequest | null;
}): React.ReactElement {
  const router = useRouter();
  if (props.status === 'verified') {
    return (
      <View className="mx-4 mt-4 p-4 rounded-2xl border border-success bg-successSubtle">
        <View className="flex-row items-center">
          <Ionicons name="checkmark-done" size={22} color="#00FF88" />
          <Text className="text-success font-semibold ml-2">Verified Business</Text>
        </View>
        {props.latest?.reviewed_at ? (
          <Text className="text-textMuted text-sm mt-2">Verified {formatRelativeTime(props.latest.reviewed_at)}</Text>
        ) : null}
      </View>
    );
  }
  if (props.status === 'pending') {
    return (
      <View className="mx-4 mt-4 p-4 rounded-2xl border border-cyan bg-cyanSubtle">
        <Text className="text-cyan font-semibold">Verification Under Review</Text>
        <Text className="text-textMuted text-sm mt-2">
          Submitted {props.latest ? formatRelativeTime(props.latest.submitted_at) : 'recently'}. Typical review: 2–3
          business days.
        </Text>
      </View>
    );
  }
  if (props.status === 'rejected') {
    return (
      <View className="mx-4 mt-4 p-4 rounded-2xl border border-error bg-errorSubtle">
        <Text className="text-error font-semibold">Verification Rejected</Text>
        <Text className="text-textMuted text-sm mt-2">
          {props.latest?.admin_notes ?? 'Please review your documents and reapply.'}
        </Text>
        <View className="mt-3">
          <Button title="Reapply" onPress={() => router.push('/verification/apply')} />
        </View>
      </View>
    );
  }
  return (
    <View className="mx-4 mt-4 p-4 rounded-2xl border border-warning bg-warningSubtle">
      <Text className="text-warning font-semibold">Get Verified</Text>
      <Text className="text-textMuted text-sm mt-2">Build trust with buyers. Verified sellers get a badge.</Text>
      <View className="mt-3">
        <Button title="Apply Now" onPress={() => router.push('/verification/apply')} />
      </View>
    </View>
  );
}
