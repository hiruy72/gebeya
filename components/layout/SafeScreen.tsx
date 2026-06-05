import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';
import { colors } from '../../constants/theme';

export function SafeScreen(props: {
  children: ReactNode;
  className?: string;
  translucent?: boolean;
}): React.ReactElement {
  const bg = props.translucent ? 'transparent' : colors.background;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top', 'left', 'right']}>
      <View
        style={{ flex: 1, backgroundColor: props.translucent ? 'transparent' : colors.background }}
        className={props.className}
      >
        {props.children}
      </View>
    </SafeAreaView>
  );
}
