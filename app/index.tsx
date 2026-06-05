import { Redirect, type Href } from 'expo-router';
import { View, Text } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useOnboardingGate } from '../hooks/useOnboardingGate';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { isSupabaseConfigured } from '../lib/supabase';
import { ui } from '../lib/uiStyles';

export default function Index(): React.ReactElement {
  const { userId, profile, initialized } = useAuth();
  const { ready: onboardingReady, showOnboarding } = useOnboardingGate();

  if (!initialized || !onboardingReady) {
    return <LoadingSpinner message="Loading Gebeya…" />;
  }

  if (!isSupabaseConfigured) {
    return (
      <View style={[ui.screen, { alignItems: 'center', justifyContent: 'center', padding: 24 }]}>
        <Text style={[ui.text, { textAlign: 'center', lineHeight: 24, fontSize: 16 }]}>
          Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY to `.env`, then restart with `npx expo start -c`.
        </Text>
      </View>
    );
  }

  if (userId && profile) return <Redirect href="/(tabs)/feed" />;
  if (userId && !profile) return <Redirect href="/(auth)/register" />;

  if (showOnboarding) return <Redirect href={'/onboarding' as Href} />;

  return <Redirect href="/(auth)/login" />;
}
