import { Text, View } from 'react-native';
import { Button } from './Button';
import { colors } from '../../constants/theme';

export function ErrorFallback(props: {
  error?: Error;
  onReset?: () => void;
}): React.ReactElement {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        backgroundColor: colors.background,
      }}
    >
      <Text style={{ fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 8 }}>
        Something went wrong
      </Text>
      <Text style={{ fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: 24 }}>
        {props.error?.message ?? 'An unexpected error occurred. Please try again.'}
      </Text>
      {props.onReset ? <Button title="Try again" onPress={props.onReset} /> : null}
    </View>
  );
}
