import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';

export function SafeScreen(props: { children: ReactNode; className?: string }): React.ReactElement {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0A0A0A' }} edges={['top', 'left', 'right']}>
      <View className={`flex-1 relative bg-background ${props.className ?? ''}`}>{props.children}</View>
    </SafeAreaView>
  );
}
