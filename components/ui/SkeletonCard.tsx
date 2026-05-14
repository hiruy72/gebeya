import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

export function SkeletonCard(): React.ReactElement {
  const x = useSharedValue(-120);
  useEffect(() => {
    x.value = withRepeat(withTiming(240, { duration: 1200, easing: Easing.linear }), -1, false);
  }, [x]);
  const shimmer = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
  }));
  return (
    <View className="mb-4 overflow-hidden rounded-2xl border border-border bg-card">
      <View className="h-56 bg-surface relative overflow-hidden">
        <Animated.View
          style={[
            shimmer,
            {
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: 120,
              opacity: 0.35,
              backgroundColor: '#FFFFFF',
            },
          ]}
        />
      </View>
      <View className="p-3">
        <View className="h-4 w-2/3 bg-surface rounded mb-2" />
        <View className="h-3 w-1/3 bg-surface rounded" />
      </View>
    </View>
  );
}
