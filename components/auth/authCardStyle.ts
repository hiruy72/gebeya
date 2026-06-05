import { Platform, type ViewStyle } from 'react-native';
import { colors } from '../../constants/theme';

/** Elevated card for auth forms (iOS shadow + Android elevation). */
export const authCardStyle: ViewStyle = {
  backgroundColor: colors.card,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: 24,
  ...Platform.select({
    ios: {
      shadowColor: colors.cyan,
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: 0.16,
      shadowRadius: 28,
    },
    android: { elevation: 12 },
    default: {},
  }),
};
