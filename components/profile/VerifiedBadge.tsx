import { Alert, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { VerificationStatus } from '../../types';

const sizes = { sm: 16, md: 20, lg: 26 } as const;

export function VerifiedBadge(props: {
  status: VerificationStatus;
  size?: keyof typeof sizes;
}): React.ReactElement | null {
  if (props.status !== 'verified') return null;
  const s = sizes[props.size ?? 'md'];
  return (
    <Pressable
      accessibilityLabel="Verified business"
      onLongPress={() => {
        Alert.alert('Gebeya', 'Verified Business on Gebeya');
      }}
      hitSlop={6}
    >
      <Ionicons name="checkmark-circle" size={s} color="#00FFFF" />
    </Pressable>
  );
}
