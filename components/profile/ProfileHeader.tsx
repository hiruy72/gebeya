import { ImageBackground, Linking, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Profile } from '../../types';
import { VerifiedBadge } from './VerifiedBadge';
import { FollowButton } from './FollowButton';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';

export function ProfileHeader(props: {
  profile: Profile;
  viewerId: string | null;
  isFollowing: boolean;
  onOpenFollowers: () => void;
  onOpenFollowing: () => void;
}): React.ReactElement {
  const p = props.profile;
  const city = p.location_data?.city;
  const area = p.location_data?.area;
  const loc = [area, city].filter(Boolean).join(' · ');
  const wa = p.whatsapp ?? p.phone ?? '';
  const phone = p.phone ?? '';
  const openCall = () => {
    if (!phone) return;
    void Linking.openURL(`tel:${phone.replace(/\s/g, '')}`);
  };
  const openWa = () => {
    if (!wa) return;
    const digits = wa.replace(/\D/g, '');
    const n = digits.startsWith('0') ? `251${digits.slice(1)}` : digits;
    void Linking.openURL(`https://wa.me/${n}`);
  };
  return (
    <View>
      {p.header_url ? (
        <ImageBackground source={{ uri: p.header_url }} className="h-40 w-full border-b border-border">
          <View className="flex-1 bg-black/40" />
        </ImageBackground>
      ) : (
        <View className="h-40 w-full bg-surface border-b border-border">
          <View className="flex-1 bg-black/30" />
        </View>
      )}
      <View className="px-4 -mt-10">
        <View className="flex-row items-end">
          <Avatar uri={p.avatar_url} name={p.display_name} size={88} className="border-4 border-background" />
          <View className="flex-1 ml-3 mb-1">
            <View className="flex-row items-center">
              <Text className="text-text text-xl font-bold">{p.display_name}</Text>
              <View className="ml-1">
                <VerifiedBadge status={p.verification_status} size="md" />
              </View>
            </View>
            {p.business_category ? (
              <View className="mt-1">
                <Badge tone="cyan">{p.business_category}</Badge>
              </View>
            ) : null}
          </View>
        </View>
        {p.bio ? <Text className="text-textMuted mt-3">{p.bio}</Text> : null}
        {loc ? (
          <View className="flex-row items-center mt-2">
            <Ionicons name="location-outline" color="#888888" size={16} />
            <Text className="text-textMuted ml-1">{loc}</Text>
          </View>
        ) : null}
        <View className="flex-row mt-3 gap-3">
          <Pressable onPress={props.onOpenFollowers} className="flex-1 bg-surface border border-border rounded-xl p-3">
            <Text className="text-text font-semibold text-center">{p.followers_count}</Text>
            <Text className="text-textMuted text-xs text-center">Followers</Text>
          </Pressable>
          <Pressable onPress={props.onOpenFollowing} className="flex-1 bg-surface border border-border rounded-xl p-3">
            <Text className="text-text font-semibold text-center">{p.following_count}</Text>
            <Text className="text-textMuted text-xs text-center">Following</Text>
          </Pressable>
        </View>
        <View className="mt-3">
          <FollowButton
            sellerId={p.id}
            viewerId={props.viewerId}
            initialIsFollowing={props.isFollowing}
            followersCount={p.followers_count}
            isOwnProfile={props.viewerId === p.id}
          />
        </View>
        <View className="flex-row gap-3 mt-3 mb-2">
          <Pressable
            onPress={openCall}
            disabled={!phone}
            className={`flex-1 rounded-xl py-3 items-center border border-border ${phone ? 'bg-surface' : 'opacity-30'}`}
          >
            <Text className="text-text font-semibold">Call Now</Text>
          </Pressable>
          <Pressable
            onPress={openWa}
            disabled={!wa}
            className={`flex-1 rounded-xl py-3 items-center border border-cyan ${wa ? 'bg-cyanSubtle' : 'opacity-30'}`}
          >
            <Text className="text-cyan font-semibold">WhatsApp</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
