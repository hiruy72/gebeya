import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { useAuth } from '../../hooks/useAuth';
import { useSellerProfile } from '../../hooks/useSellerProfile';
import { ProfileHeader } from '../../components/profile/ProfileHeader';
import { PostGrid } from '../../components/profile/PostGrid';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useFollowStore } from '../../stores/followStore';
import { useRouter } from 'expo-router';
import { updateProfile } from '../../lib/services/authService';
import { getSavedPosts } from '../../lib/services/feedService';
import { getFollowersList, getFollowingList } from '../../lib/services/sellerService';
import type { Profile } from '../../types';
import { FeedCard } from '../../components/feed/FeedCard';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen(): React.ReactElement {
  const { userId, profile, refreshProfile, signOut } = useAuth();
  const router = useRouter();
  const { posts, reload } = useSellerProfile(userId ?? undefined);
  const followingMap = useFollowStore((s) => s.followingMap);
  const [tab, setTab] = useState<'posts' | 'about'>('posts');
  const [editOpen, setEditOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [followersOpen, setFollowersOpen] = useState(false);
  const [followingOpen, setFollowingOpen] = useState(false);
  const [followers, setFollowers] = useState<Profile[]>([]);
  const [following, setFollowing] = useState<Profile[]>([]);
  const [saved, setSaved] = useState<Awaited<ReturnType<typeof getSavedPosts>>>([]);

  const [draft, setDraft] = useState({
    display_name: profile?.display_name ?? '',
    bio: profile?.bio ?? '',
    phone: profile?.phone ?? '',
    whatsapp: profile?.whatsapp ?? '',
    city: profile?.location_data?.city ?? '',
    area: profile?.location_data?.area ?? '',
    address: profile?.location_data?.address ?? '',
  });

  useEffect(() => {
    setDraft({
      display_name: profile?.display_name ?? '',
      bio: profile?.bio ?? '',
      phone: profile?.phone ?? '',
      whatsapp: profile?.whatsapp ?? '',
      city: profile?.location_data?.city ?? '',
      area: profile?.location_data?.area ?? '',
      address: profile?.location_data?.address ?? '',
    });
  }, [profile]);

  if (!profile || !userId) {
    return (
      <SafeScreen>
        <Text className="text-textMuted px-4 pt-6">Loading profile…</Text>
      </SafeScreen>
    );
  }

  const banner = () => {
    if (profile.is_seller && profile.verification_status === 'unverified') {
      return (
        <Pressable onPress={() => router.push('/verification/apply')} className="mx-4 mt-3 p-3 rounded-xl border border-warning bg-warningSubtle">
          <Text className="text-warning font-semibold">Get Verified → Apply Now</Text>
        </Pressable>
      );
    }
    if (profile.is_seller && profile.verification_status === 'pending') {
      return (
        <Pressable onPress={() => router.push('/verification/status')} className="mx-4 mt-3 p-3 rounded-xl border border-cyan bg-cyanSubtle">
          <Text className="text-cyan font-semibold">Verification Under Review</Text>
        </Pressable>
      );
    }
    if (profile.is_seller && profile.verification_status === 'verified') {
      return (
        <View className="mx-4 mt-3 p-3 rounded-xl border border-success bg-successSubtle flex-row items-center">
          <Ionicons name="checkmark-circle" color="#00FF88" size={18} />
          <Text className="text-success font-semibold ml-2">Verified Business</Text>
        </View>
      );
    }
    if (profile.is_seller && profile.verification_status === 'rejected') {
      return (
        <Pressable onPress={() => router.push('/verification/status')} className="mx-4 mt-3 p-3 rounded-xl border border-error bg-errorSubtle">
          <Text className="text-error font-semibold">Verification Rejected — View Reason — Reapply</Text>
        </Pressable>
      );
    }
    return null;
  };

  return (
    <SafeScreen>
      <ScrollView>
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
        {banner()}
        <View className="px-4 mt-4 flex-row gap-2">
          <Button title="Edit Profile" variant="outline" onPress={() => setEditOpen(true)} />
          <Button
            title="My Saved Posts"
            variant="outline"
            onPress={async () => {
              const rows = await getSavedPosts(userId);
              setSaved(rows);
              setSavedOpen(true);
            }}
          />
        </View>

        <View className="flex-row px-4 mt-4 gap-2">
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

        {tab === 'posts' ? (
          <View className="mt-3">
            <PostGrid posts={posts} />
          </View>
        ) : (
          <View className="px-4 mt-4 pb-6">
            <Text className="text-text font-semibold">Business</Text>
            <Text className="text-textMuted mt-1">Category: {profile.business_category ?? '—'}</Text>
            <Text className="text-textMuted mt-1">Email: {profile.email ?? '—'}</Text>
            <Text className="text-textMuted mt-1">Phone: {profile.phone ?? '—'}</Text>
            <Text className="text-textMuted mt-1">WhatsApp: {profile.whatsapp ?? '—'}</Text>
          </View>
        )}

        <View className="px-4 mt-6 mb-10">
          <Button
            title="Sign out"
            variant="danger"
            onPress={async () => {
              await signOut();
              router.replace('/(auth)/login');
            }}
          />
        </View>
      </ScrollView>

      <Modal visible={editOpen} animationType="slide" onRequestClose={() => setEditOpen(false)}>
        <View className="flex-1 bg-background pt-12 px-4">
          <Text className="text-text text-xl font-bold mb-3">Edit profile</Text>
          <ScrollView>
            <Input label="Display name" value={draft.display_name} onChangeText={(t) => setDraft((d) => ({ ...d, display_name: t }))} />
            <Input label="Bio" value={draft.bio} onChangeText={(t) => setDraft((d) => ({ ...d, bio: t }))} multiline />
            <Input label="Phone" value={draft.phone} onChangeText={(t) => setDraft((d) => ({ ...d, phone: t }))} keyboardType="phone-pad" />
            <Input label="WhatsApp" value={draft.whatsapp} onChangeText={(t) => setDraft((d) => ({ ...d, whatsapp: t }))} keyboardType="phone-pad" />
            <Input label="City" value={draft.city} onChangeText={(t) => setDraft((d) => ({ ...d, city: t }))} />
            <Input label="Area" value={draft.area} onChangeText={(t) => setDraft((d) => ({ ...d, area: t }))} />
            <Input label="Address" value={draft.address} onChangeText={(t) => setDraft((d) => ({ ...d, address: t }))} multiline />
          </ScrollView>
          <View className="flex-row gap-3 pb-8">
            <Button title="Cancel" variant="outline" onPress={() => setEditOpen(false)} />
            <View className="flex-1">
              <Button
                title="Save"
                onPress={async () => {
                  await updateProfile(userId, {
                    display_name: draft.display_name,
                    bio: draft.bio || null,
                    phone: draft.phone || null,
                    whatsapp: draft.whatsapp || null,
                    location_data: {
                      city: draft.city || undefined,
                      area: draft.area || undefined,
                      address: draft.address || undefined,
                    },
                  });
                  await refreshProfile();
                  await reload();
                  setEditOpen(false);
                }}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={savedOpen} animationType="slide" onRequestClose={() => setSavedOpen(false)}>
        <View className="flex-1 bg-background pt-12 px-4">
          <Text className="text-text text-xl font-bold mb-3">Saved posts</Text>
          <ScrollView>
            {saved.map((p) => (
              <View key={p.id} className="mb-4">
                <FeedCard post={p} />
              </View>
            ))}
          </ScrollView>
          <Button title="Close" variant="outline" onPress={() => setSavedOpen(false)} />
        </View>
      </Modal>

      <Modal visible={followersOpen} animationType="fade" transparent onRequestClose={() => setFollowersOpen(false)}>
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

      <Modal visible={followingOpen} animationType="fade" transparent onRequestClose={() => setFollowingOpen(false)}>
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
