import { Text, Pressable, ActivityIndicator, type ViewStyle, type TextStyle } from 'react-native';
import type { ReactNode } from 'react';
import { colors } from '../../constants/theme';

export function Button(props: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'ghost' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  left?: ReactNode;
}): React.ReactElement {
  const { title, onPress, variant = 'primary', disabled, loading, className, left } = props;

  const containerStyle: ViewStyle =
    variant === 'primary'
      ? { backgroundColor: colors.cyan, borderColor: colors.cyan }
      : variant === 'outline'
        ? { backgroundColor: colors.card, borderColor: colors.cyan }
        : variant === 'danger'
          ? { backgroundColor: colors.errorSubtle, borderColor: colors.error }
          : { backgroundColor: 'transparent', borderColor: 'transparent' };

  const labelStyle: TextStyle =
    variant === 'primary'
      ? { color: colors.onAccent, fontWeight: '700' }
      : variant === 'outline'
        ? { color: colors.cyan, fontWeight: '700' }
        : variant === 'danger'
          ? { color: colors.error, fontWeight: '600' }
          : { color: colors.text, fontWeight: '500' };

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      className={className}
      style={[
        {
          borderRadius: 16,
          paddingHorizontal: 16,
          paddingVertical: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          opacity: disabled ? 0.4 : 1,
        },
        containerStyle,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.onAccent : colors.cyan} />
      ) : (
        <>
          {left}
          <Text style={[labelStyle, left ? { marginLeft: 8 } : undefined]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}
