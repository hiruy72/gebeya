import { useState } from 'react';
import { LayoutChangeEvent, Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useEffect } from 'react';
import { useFeedStore } from '../../stores/feedStore';

export function FeedTabs(): React.ReactElement {
  const activeTab = useFeedStore((s) => s.activeTab);
  const setActiveTab = useFeedStore((s) => s.setActiveTab);
  const [half, setHalf] = useState(0);
  const x = useSharedValue(0);
  useEffect(() => {
    if (half <= 0) return;
    x.value = withSpring(activeTab === 'forYou' ? 0 : half, { damping: 18, stiffness: 200 });
  }, [activeTab, half, x]);
  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
    width: half > 0 ? half : 0,
  }));
  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    setHalf(Math.floor(w / 2));
  };
  return (
    <View className="px-4 pt-2 pb-3">
      <View className="relative h-11 rounded-full bg-surface border border-border overflow-hidden" onLayout={onLayout}>
        {half > 0 ? (
          <Animated.View
            className="absolute left-0 top-0 bottom-0 rounded-full bg-cyanSubtle border border-cyan m-0.5"
            style={pillStyle}
          />
        ) : null}
        <View className="flex-row h-full">
          <Pressable className="flex-1 items-center justify-center" onPress={() => setActiveTab('forYou')}>
            <Text className={activeTab === 'forYou' ? 'text-cyan font-semibold' : 'text-textMuted'}>For You</Text>
          </Pressable>
          <Pressable className="flex-1 items-center justify-center" onPress={() => setActiveTab('following')}>
            <Text className={activeTab === 'following' ? 'text-cyan font-semibold' : 'text-textMuted'}>
              Following
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
