import { Text, View } from 'react-native';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/Button';
import { supabase } from '../../lib/supabase';
import { VerificationStatusPanel } from '../../components/verification/VerificationStatus';
import { PostForm } from '../../components/studio/PostForm';
import { useVerification } from '../../hooks/useVerification';

export default function StudioScreen(): React.ReactElement {
  const { userId, profile, refreshProfile } = useAuth();
  const { status, latest, reload } = useVerification(userId);

  if (!profile || !userId) {
    return (
      <SafeScreen>
        <Text className="text-textMuted px-4 pt-6">Sign in to use Studio.</Text>
      </SafeScreen>
    );
  }

  if (!profile.is_seller) {
    return (
      <SafeScreen>
        <View className="px-6 pt-10">
          <Text className="text-text text-2xl font-bold">Become a Seller</Text>
          <Text className="text-textMuted mt-2">
            List products and services as posts, reach buyers, and get verified to build trust.
          </Text>
          <View className="mt-6">
            <Button
              title="Enable seller tools"
              onPress={async () => {
                await supabase.from('profiles').update({ is_seller: true }).eq('id', userId);
                await refreshProfile();
              }}
            />
          </View>
        </View>
      </SafeScreen>
    );
  }

  if (profile.verification_status !== 'verified') {
    return (
      <SafeScreen>
        <View className="pt-4">
          <Text className="text-text px-4 text-lg font-semibold">Studio is locked until you are verified</Text>
          <VerificationStatusPanel status={profile.verification_status} latest={latest} />
          <View className="px-4 mt-4">
            <Button title="Refresh status" variant="outline" onPress={() => void reload()} />
          </View>
        </View>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen>
      <View className="px-4 pt-3 pb-2 border-b border-border">
        <Text className="text-text text-lg font-bold">Create a post</Text>
        <Text className="text-textMuted text-sm mt-1">Upload up to 8 images, set price, and publish.</Text>
      </View>
      <PostForm sellerId={userId} businessCategory={profile.business_category} />
    </SafeScreen>
  );
}
