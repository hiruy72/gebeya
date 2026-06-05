import { StyleSheet, View } from 'react-native';
import { authAmbient, colors } from '../../constants/theme';

/** Decorative layers behind auth & onboarding — no pointer events. */
export function AuthBackdrop(): React.ReactElement {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" className="overflow-hidden">
      <View
        style={[
          styles.blob,
          {
            top: -80,
            right: -60,
            width: 260,
            height: 260,
            borderRadius: 130,
            backgroundColor: authAmbient.blobTop,
          },
        ]}
      />
      <View
        style={[
          styles.blob,
          {
            top: '38%',
            left: -90,
            width: 220,
            height: 220,
            borderRadius: 110,
            backgroundColor: authAmbient.blobMid,
          },
        ]}
      />
      <View
        style={[
          styles.blob,
          {
            bottom: -40,
            right: -20,
            width: 180,
            height: 180,
            borderRadius: 90,
            backgroundColor: authAmbient.blobBottom,
          },
        ]}
      />
      <View
        style={[
          styles.blob,
          {
            bottom: '12%',
            left: '10%',
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: colors.cyanSubtle,
            opacity: 0.9,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  blob: {
    position: 'absolute',
  },
});
