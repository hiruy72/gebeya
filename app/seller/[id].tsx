import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { useSellerProfile } from '../../hooks/useSellerProfile';
import { useAuth } from '../../hooks/useAuth';
import { ProfileHeader } from '../../components/profile/ProfileHeader';
import { PostGrid } from '../../components/profile/PostGrid';
import { getFollowersList, getFollowingList } from '../../lib/services/sellerService';
import type { Profile } from '../../types';
import { useFollowStore } from '../../stores/followStore';

export default function SellerScreen(): React.ReactElement {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sellerId = Array.isArray(id) ? id[0] : id;
  const { userId } = useAuth();
  const { profile, posts, loading } = useSellerProfile(sellerId);
  const followingMap = useFollowStore((s) => s.followingMap);
  const router = useRouter();
  const [tab, setTab] = useState<'posts' | 'about'>('posts');
  const [followersOpen, setFollowersOpen] = useState(false);
  const [followingOpen, setFollowingOpen] = useState(false);
  const [followers, setFollowers] = useState<Profile[]>([]);
  const [following, setFollowing] = useState<Profile[]>([]);

  if (!sellerId || loading || !profile) {
    return (
      <SafeScreen>
        <Text className="text-textMuted px-4 pt-6">Loading…</Text>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen>
      <ScrollView stickyHeaderIndices={[1]}>
        <ProfileHeader
          profile={profile}
          viewerId={userId}
          isFollowing={Boolean(followingMap[profile.id])}
          onOpenFollowers={async () => {
            const rows = await getFollowersList(profile.id);
            setFollowers(rows);
            setFollowersOpen(true);
          }}
          onOpenFollowing={async () => {
            const rows = await getFollowingList(profile.id);
            setFollowing(rows);
            setFollowingOpen(true);
          }}
        />

        <View className="bg-background border-b border-border px-4 py-2">
          <View className="flex-row gap-2">
            <Pressable
              onPress={() => setTab('posts')}
              className={`flex-1 py-2 rounded-xl border items-center ${tab === 'posts' ? 'border-cyan bg-cyanSubtle' : 'border-border bg-surface'}`}
            >
              <Text className={tab === 'posts' ? 'text-cyan font-semibold' : 'text-textMuted'}>Posts</Text>
            </Pressable>
            <Pressable
              onPress={() => setTab('about')}
              className={`flex-1 py-2 rounded-xl border items-center ${tab === 'about' ? 'border-cyan bg-cyanSubtle' : 'border-border bg-surface'}`}
            >
              <Text className={tab === 'about' ? 'text-cyan font-semibold' : 'text-textMuted'}>About</Text>
            </Pressable>
          </View>
        </View>

        {tab === 'posts' ? (
          <View className="mt-3 pb-10">
            <PostGrid posts={posts} />
          </View>
        ) : (
          <View className="px-4 mt-4 pb-10">
            <Text className="text-text font-semibold">About</Text>
            <Text className="text-textMuted mt-2">{profile.bio ?? 'No bio yet.'}</Text>
            <Text className="text-textMuted mt-2">Category: {profile.business_category ?? '—'}</Text>
          </View>
        )}
      </ScrollView>

      <Modal visible={followersOpen} transparent animationType="fade" onRequestClose={() => setFollowersOpen(false)}>
        <Pressable className="flex-1 bg-overlay justify-end" onPress={() => setFollowersOpen(false)}>
          <View className="bg-card border border-border rounded-t-3xl p-4 max-h-[70%]">
            <Text className="text-text font-semibold mb-2">Followers</Text>
            <ScrollView>
              {followers.map((p) => (
                <Pressable key={p.id} onPress={() => router.push(`/seller/${p.id}`)} className="py-2">
                  <Text className="text-text">{p.display_name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      <Modal visible={followingOpen} transparent animationType="fade" onRequestClose={() => setFollowingOpen(false)}>
        <Pressable className="flex-1 bg-overlay justify-end" onPress={() => setFollowingOpen(false)}>
          <View className="bg-card border border-border rounded-t-3xl p-4 max-h-[70%]">
            <Text className="text-text font-semibold mb-2">Following</Text>
            <ScrollView>
              {following.map((p) => (
                <Pressable key={p.id} onPress={() => router.push(`/seller/${p.id}`)} className="py-2">
                  <Text className="text-text">{p.display_name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </SafeScreen>
  );
}
