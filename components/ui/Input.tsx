import { TextInput, View, Text, type TextStyle } from 'react-native';
import { colors } from '../../constants/theme';
import { ui } from '../../lib/uiStyles';

export function Input(props: {
  label?: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  error?: string;
  multiline?: boolean;
  className?: string;
}): React.ReactElement {
  const { label, value, onChangeText, placeholder, secureTextEntry, keyboardType, autoCapitalize, error, multiline } =
    props;

  const inputStyle: TextStyle = {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface,
    borderColor: error ? colors.error : colors.border,
  };

  return (
    <View style={{ marginBottom: 16 }} className={props.className}>
      {label ? <Text style={[ui.textMuted, { marginBottom: 6, fontSize: 14, fontWeight: '500' }]}>{label}</Text> : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textFaint}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        multiline={multiline}
        style={[inputStyle, multiline ? { minHeight: 100, textAlignVertical: 'top' } : undefined]}
      />
      {error ? <Text style={[ui.textError, { fontSize: 12, marginTop: 6 }]}>{error}</Text> : null}
    </View>
  );
}
