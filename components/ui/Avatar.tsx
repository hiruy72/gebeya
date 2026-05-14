import { Image, View, Text } from 'react-native';

export function Avatar(props: {
  uri?: string | null;
  name: string;
  size?: number;
  className?: string;
}): React.ReactElement {
  const size = props.size ?? 40;
  const initials = props.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  if (props.uri) {
    return (
      <Image
        accessibilityIgnoresInvertColors
        source={{ uri: props.uri }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
        className={`border border-border ${props.className ?? ''}`}
      />
    );
  }
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2 }}
      className={`items-center justify-center bg-cyanSubtle border border-border ${props.className ?? ''}`}
    >
      <Text style={{ fontSize: size * 0.35 }} className="text-cyan font-bold">
        {initials}
      </Text>
    </View>
  );
}
