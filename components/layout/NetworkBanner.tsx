import { Text, View } from 'react-native';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { colors } from '../../constants/theme';

export function NetworkBanner(): React.ReactElement | null {
  const { isOnline } = useNetworkStatus();
  if (isOnline) return null;

  return (
    <View
      style={{
        backgroundColor: colors.warningSubtle,
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: colors.warning,
      }}
    >
      <Text style={{ color: colors.warning, fontSize: 13, fontWeight: '600', textAlign: 'center' }}>
        You are offline. Some features may be unavailable.
      </Text>
    </View>
  );
}
