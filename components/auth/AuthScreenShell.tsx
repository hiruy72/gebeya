import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  type ViewStyle,
} from 'react-native';
import { AuthBackdrop } from './AuthBackdrop';
import { SafeScreen } from '../layout/SafeScreen';
import { authLayout, colors } from '../../constants/theme';

export function AuthScreenShell(props: {
  children: ReactNode;
  center?: boolean;
}): React.ReactElement {
  const columnStyle: ViewStyle = {
    width: '100%',
    maxWidth: authLayout.maxContentWidth,
    alignSelf: 'center',
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AuthBackdrop />
      <SafeScreen translucent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1, zIndex: 10 }}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 56 : 0}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={{ flex: 1 }}
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: props.center ? 'center' : 'flex-start',
              paddingHorizontal: 24,
              paddingTop: props.center ? 24 : 16,
              paddingBottom: 40,
            }}
          >
            <View style={columnStyle}>{props.children}</View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeScreen>
    </View>
  );
}
