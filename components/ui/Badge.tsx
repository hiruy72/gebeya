import { Text, View } from 'react-native';

export function Badge(props: { children: string; tone?: 'neutral' | 'cyan' | 'success' | 'warning' }): React.ReactElement {
  const tone = props.tone ?? 'neutral';
  const bg =
    tone === 'cyan'
      ? 'bg-cyanSubtle border-cyan'
      : tone === 'success'
        ? 'bg-successSubtle border-success'
        : tone === 'warning'
          ? 'bg-warningSubtle border-warning'
          : 'bg-surface border-border';
  const fg =
    tone === 'cyan'
      ? 'text-cyan'
      : tone === 'success'
        ? 'text-success'
        : tone === 'warning'
          ? 'text-warning'
          : 'text-textMuted';
  return (
    <View className={`self-start rounded-full border px-2 py-0.5 ${bg}`}>
      <Text className={`text-xs ${fg}`}>{props.children}</Text>
    </View>
  );
}
