import { Text, View } from 'react-native';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { VerificationForm } from '../../components/verification/VerificationForm';
import { useAuth } from '../../hooks/useAuth';
import { useRouter } from 'expo-router';

export default function VerificationApplyScreen(): React.ReactElement {
  const { userId, profile, refreshProfile } = useAuth();
  const router = useRouter();
  if (!userId || !profile) {
    return (
      <SafeScreen>
        <Text className="text-textMuted px-4 pt-6">Sign in as a seller to apply.</Text>
      </SafeScreen>
    );
  }
  return (
    <SafeScreen>
      <View className="px-4 pt-3 pb-2 border-b border-border">
        <Text className="text-text text-lg font-bold">Seller verification</Text>
        <Text className="text-textMuted text-sm mt-1">Submit documents for review.</Text>
      </View>
      <VerificationForm
        sellerId={userId}
        onSubmitted={async () => {
          await refreshProfile();
          router.replace('/verification/status');
        }}
      />
    </SafeScreen>
  );
}
