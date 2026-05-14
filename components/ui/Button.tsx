import { Text, Pressable, ActivityIndicator } from 'react-native';
import type { ReactNode } from 'react';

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
  const base =
    'rounded-xl px-4 py-3 flex-row items-center justify-center border border-border';
  const styles =
    variant === 'primary'
      ? 'bg-cyan active:opacity-90'
      : variant === 'outline'
        ? 'bg-transparent border-cyan'
        : variant === 'danger'
          ? 'bg-errorSubtle border-error'
          : 'bg-transparent border-transparent';
  const text =
    variant === 'primary'
      ? 'text-background font-semibold'
      : variant === 'outline'
        ? 'text-cyan font-semibold'
        : variant === 'danger'
          ? 'text-error font-semibold'
          : 'text-text font-medium';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      className={`${base} ${styles} ${disabled ? 'opacity-40' : ''} ${className ?? ''}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#0A0A0A' : '#00FFFF'} />
      ) : (
        <>
          {left}
          <Text className={`${text} ${left ? 'ml-2' : ''}`}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}
