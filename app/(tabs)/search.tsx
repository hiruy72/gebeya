import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { debounce } from '../../lib/utils';
import type { BusinessCategory, FeedPost, Profile } from '../../types';
import { searchPosts } from '../../lib/services/feedService';
import { searchSellers } from '../../lib/services/sellerService';
import { FeedCard } from '../../components/feed/FeedCard';
import { useAuth } from '../../hooks/useAuth';
import { Avatar } from '../../components/ui/Avatar';
import { VerifiedBadge } from '../../components/profile/VerifiedBadge';
import { FollowButton } from '../../components/profile/FollowButton';
import { useRouter } from 'expo-router';
import { useFollowStore } from '../../stores/followStore';

type Mode = 'posts' | 'sellers';

export default function SearchScreen(): React.ReactElement {
  const { userId } = useAuth();
  const router = useRouter();
  const loadFollowingMap = useFollowStore((s) => s.actions.loadFollowingMap);
  const followingMap = useFollowStore((s) => s.followingMap);
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [cat, setCat] = useState<BusinessCategory | 'all'>('all');
  const [mode, setMode] = useState<Mode>('posts');
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [sellers, setSellers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);

  const runDebounced = useMemo(
    () =>
      debounce((text: string) => {
        setDebounced(text);
      }, 300),
    []
  );

  useEffect(() => {
    runDebounced(q);
  }, [q, runDebounced]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (!debounced.trim()) {
        setPosts([]);
        setSellers([]);
        return;
      }
      setLoading(true);
      try {
        if (mode === 'posts') {
          const rows = await searchPosts(debounced.trim(), cat, 0, 30, userId);
          if (!cancelled) setPosts(rows);
        } else {
          const rows = await searchSellers(debounced.trim(), cat, 30);
          if (!cancelled) setSellers(rows);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [debounced, cat, mode, userId]);

  useEffect(() => {
    if (mode === 'sellers' && sellers.length > 0) void loadFollowingMap(sellers.map((s) => s.id));
  }, [mode, sellers, loadFollowingMap]);

  const pills: (BusinessCategory | 'all')[] = ['all', 'restaurant', 'hotel', 'retail', 'service'];

  return (
    <SafeScreen>
      <View className="px-4 pt-3">
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search posts or sellers"
          placeholderTextColor="#444444"
          className="rounded-xl border border-border bg-surface px-3 py-3 text-text"
        />
        <View className="flex-row mt-3 flex-wrap gap-2">
          {pills.map((p) => (
            <Pressable
              key={p}
              onPress={() => setCat(p)}
              className={`px-3 py-2 rounded-full border ${cat === p ? 'border-cyan bg-cyanSubtle' : 'border-border bg-card'}`}
            >
              <Text className={cat === p ? 'text-cyan' : 'text-textMuted'}>{p === 'all' ? 'All' : p}</Text>
            </Pressable>
          ))}
        </View>
        <View className="flex-row mt-3 gap-2">
          <Pressable
            onPress={() => setMode('posts')}
            className={`flex-1 py-2 rounded-xl border items-center ${mode === 'posts' ? 'border-cyan bg-cyanSubtle' : 'border-border bg-surface'}`}
          >
            <Text className={mode === 'posts' ? 'text-cyan font-semibold' : 'text-textMuted'}>Posts</Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('sellers')}
            className={`flex-1 py-2 rounded-xl border items-center ${mode === 'sellers' ? 'border-cyan bg-cyanSubtle' : 'border-border bg-surface'}`}
          >
            <Text className={mode === 'sellers' ? 'text-cyan font-semibold' : 'text-textMuted'}>Sellers</Text>
          </Pressable>
        </View>
      </View>

      {mode === 'posts' ? (
        <FlatList
          data={posts}
          keyExtractor={(p: FeedPost) => p.id}
          renderItem={({ item }: { item: FeedPost }) => (
            <View className="px-4 pt-3">
              <FeedCard post={item} />
            </View>
          )}
          ListEmptyComponent={
            <Text className="text-textMuted text-center mt-8">{loading ? 'Searching…' : debounced ? 'No results' : 'Type to search'}</Text>
          }
        />
      ) : (
        <FlatList
          data={sellers}
          keyExtractor={(s: Profile) => s.id}
          renderItem={({ item }: { item: Profile }) => (
            <Pressable onPress={() => router.push(`/seller/${item.id}`)} className="px-4 py-3 border-b border-border flex-row items-center">
              <Avatar uri={item.avatar_url} name={item.display_name} size={44} />
              <View className="ml-3 flex-1">
                <View className="flex-row items-center">
                  <Text className="text-text font-semibold">{item.display_name}</Text>
                  <View className="ml-1">
                    <VerifiedBadge status={item.verification_status} size="sm" />
                  </View>
                </View>
                <Text className="text-textMuted text-xs mt-1">{item.followers_count} followers</Text>
              </View>
              <FollowButton
                sellerId={item.id}
                viewerId={userId}
                initialIsFollowing={Boolean(followingMap[item.id])}
                followersCount={item.followers_count}
                isOwnProfile={userId === item.id}
              />
            </Pressable>
          )}
          ListEmptyComponent={
            <Text className="text-textMuted text-center mt-8">{loading ? 'Searching…' : debounced ? 'No sellers' : 'Type to search'}</Text>
          }
        />
      )}
    </SafeScreen>
  );
}
