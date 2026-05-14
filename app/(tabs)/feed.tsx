import { useEffect, useState, useCallback } from 'react';
import { FlatList, RefreshControl, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { FeedTabs } from '../../components/feed/FeedTabs';
import { FeedCard } from '../../components/feed/FeedCard';
import { SkeletonCard } from '../../components/ui/SkeletonCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { useFeed } from '../../hooks/useFeed';
import { useFeedStore } from '../../stores/feedStore';
import type { FeedPost } from '../../types';

export default function FeedScreen(): React.ReactElement {
  const { userId } = useAuth();
  const router = useRouter();
  const activeTab = useFeedStore((s) => s.activeTab);
  const { posts, loading, error, refreshing, loadMore, refresh } = useFeed(userId);

  const header = useCallback(
    () => (
      <View>
        <FeedTabs />
        {error ? (
          <Text className="text-error px-4 py-2">{error}</Text>
        ) : null}
      </View>
    ),
    [error]
  );

  return (
    <SafeScreen>
      <FlatList
        data={posts}
        keyExtractor={(p: FeedPost) => p.id}
        ListHeaderComponent={header}
        renderItem={({ item }: { item: FeedPost }) => <FeedCard post={item} />}
        onEndReachedThreshold={0.6}
        onEndReached={() => void loadMore()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor="#00FFFF" />}
        ListEmptyComponent={
          loading ? (
            <View className="px-4 pt-2">
              <SkeletonCard />
              <SkeletonCard />
            </View>
          ) : activeTab === 'following' ? (
            <EmptyState
              title="No posts yet"
              description="Follow sellers to see their posts here."
              actionLabel="Discover Sellers"
              onAction={() => router.push('/(tabs)/search')}
            />
          ) : (
            <EmptyState title="No posts yet" description="Check back soon for new listings." />
          )
        }
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
      />
    </SafeScreen>
  );
}
