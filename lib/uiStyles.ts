import { StyleSheet } from 'react-native';
import { colors } from '../constants/theme';

/** Inline styles so screens stay readable if NativeWind classes fail to apply. */
export const ui = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  text: {
    color: colors.text,
  },
  textMuted: {
    color: colors.textMuted,
  },
  textAccent: {
    color: colors.cyan,
  },
  textError: {
    color: colors.error,
  },
  textSuccess: {
    color: colors.success,
  },
  textOnAccent: {
    color: colors.onAccent,
  },
});
