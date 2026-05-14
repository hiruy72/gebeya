import { Redirect, Stack } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';

export default function AdminLayout(): React.ReactElement {
  const { profile } = useAuth();
  if (!profile?.is_admin) {
    return <Redirect href="/(tabs)/feed" />;
  }
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTitle: 'Gebeya Admin',
        headerStyle: { backgroundColor: '#0A0A0A' },
        headerTintColor: '#FFFFFF',
      }}
    />
  );
}
