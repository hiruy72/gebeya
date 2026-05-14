import { TextInput, View, Text } from 'react-native';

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
  return (
    <View className={`mb-3 ${props.className ?? ''}`}>
      {label ? <Text className="text-textMuted mb-1 text-sm">{label}</Text> : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#444444"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        multiline={multiline}
        className={`rounded-xl border px-3 py-3 text-text ${
          error ? 'border-error' : 'border-border bg-surface'
        }`}
        style={multiline ? { minHeight: 100, textAlignVertical: 'top' } : undefined}
      />
      {error ? <Text className="text-error text-xs mt-1">{error}</Text> : null}
    </View>
  );
}
