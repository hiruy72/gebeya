import { Redirect } from 'expo-router';
import { View, Text } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { isSupabaseConfigured } from '../lib/supabase';

export default function Index(): React.ReactElement {
  const { userId, profile, initialized } = useAuth();
  if (!initialized) return <LoadingSpinner />;
  if (!isSupabaseConfigured) {
    return (
      <View className="flex-1 bg-background items-center justify-center px-6">
        <Text className="text-text text-center">
          Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in a `.env` file for Expo.
        </Text>
      </View>
    );
  }
  if (!userId) return <Redirect href="/(auth)/login" />;
  if (!profile) return <Redirect href="/(auth)/register" />;
  return <Redirect href="/(tabs)/feed" />;
}
