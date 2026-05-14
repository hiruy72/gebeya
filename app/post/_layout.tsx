import { Stack } from 'expo-router';

export default function PostStack(): React.ReactElement {
  return <Stack screenOptions={{ headerShown: true, headerTitle: 'Gebeya (ገበያ)', headerStyle: { backgroundColor: '#0A0A0A' }, headerTintColor: '#FFFFFF' }} />;
}
