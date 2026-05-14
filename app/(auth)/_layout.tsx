import { Stack } from 'expo-router';

export default function AuthLayout(): React.ReactElement {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: '#0A0A0A' },
        headerTintColor: '#FFFFFF',
        title: 'Gebeya (ገበያ)',
      }}
    />
  );
}
