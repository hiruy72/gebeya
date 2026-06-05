import { ActivityIndicator, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { ui } from '../../lib/uiStyles';

export function LoadingSpinner(props: { message?: string }): React.ReactElement {
  return (
    <View style={[ui.screen, { alignItems: 'center', justifyContent: 'center', padding: 24 }]}>
      <ActivityIndicator color={colors.cyan} size="large" />
      {props.message ? (
        <Text style={[ui.textMuted, { marginTop: 16, textAlign: 'center' }]}>{props.message}</Text>
      ) : null}
    </View>
  );
}
