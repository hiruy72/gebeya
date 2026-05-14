import { useEffect, useRef } from 'react';
import { LayoutAnimation, Platform, Text, UIManager, View } from 'react-native';
import { Button } from '../ui/Button';
import { useFollow } from '../../hooks/useFollow';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export function FollowButton(props: {
  sellerId: string;
  viewerId: string | null;
  initialIsFollowing: boolean;
  followersCount: number;
  isOwnProfile: boolean;
}): React.ReactElement | null {
  const { isFollowing, followersCount, busy, toggle } = useFollow(
    props.sellerId,
    props.initialIsFollowing,
    props.followersCount
  );
  const prev = useRef(followersCount);
  useEffect(() => {
    if (prev.current !== followersCount) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      prev.current = followersCount;
    }
  }, [followersCount]);

  if (!props.viewerId || props.isOwnProfile) {
    return (
      <View className="px-3 py-2 rounded-xl border border-border bg-surface">
        <Text className="text-textMuted text-sm text-center">{props.followersCount} followers</Text>
      </View>
    );
  }

  return (
    <View className="gap-2">
      <Button
        title={isFollowing ? 'Following' : 'Follow'}
        variant={isFollowing ? 'outline' : 'primary'}
        loading={busy}
        onPress={() => void toggle()}
      />
      <Text className="text-textMuted text-xs text-center">{followersCount} followers</Text>
    </View>
  );
}
