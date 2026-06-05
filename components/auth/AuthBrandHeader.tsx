import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { appName, colors } from '../../constants/theme';
import { ui } from '../../lib/uiStyles';

export function AuthBrandHeader(props: {
  icon?: keyof typeof Ionicons.glyphMap;
  title?: string;
  subtitle?: string;
}): React.ReactElement {
  const icon = props.icon ?? 'storefront-outline';
  return (
    <View style={{ alignItems: 'center', marginBottom: 32 }}>
      <View
        style={{
          width: 80,
          height: 80,
          borderRadius: 22,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 20,
          backgroundColor: colors.cyan,
          shadowColor: colors.cyan,
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.28,
          shadowRadius: 18,
          elevation: 12,
        }}
      >
        <Ionicons name={icon} size={38} color={colors.onAccent} />
      </View>
      <Text style={[ui.text, { fontSize: 30, fontWeight: '700', textAlign: 'center' }]}>{appName.latin}</Text>
      <Text style={[ui.textAccent, { fontSize: 18, fontWeight: '600', marginTop: 4, textAlign: 'center' }]}>
        {appName.amharic}
      </Text>
      {props.title ? (
        <Text style={[ui.text, { fontSize: 20, fontWeight: '700', marginTop: 20, textAlign: 'center' }]}>
          {props.title}
        </Text>
      ) : null}
      <Text style={[ui.textMuted, { fontSize: 14, marginTop: 8, textAlign: 'center', lineHeight: 20, maxWidth: 300 }]}>
        {props.subtitle ?? appName.tagline}
      </Text>
    </View>
  );
}
