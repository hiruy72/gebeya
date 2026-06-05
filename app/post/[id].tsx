import { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { usePost } from '../../hooks/usePost';
import { useAuth } from '../../hooks/useAuth';
import { ImageCarousel } from '../../components/feed/ImageCarousel';
import { VerifiedBadge } from '../../components/profile/VerifiedBadge';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { toggleSave } from '../../lib/services/postService';
import { sharePost } from '../../lib/linking';
import type { HotelMetadata, RestaurantMetadata, RetailMetadata, ServiceMetadata } from '../../types';

export default function PostScreen(): React.ReactElement {
  const { id } = useLocalSearchParams<{ id: string }>();
  const postId = Array.isArray(id) ? id[0] : id;
  const { userId } = useAuth();
  const router = useRouter();
  const { post, related, loading, reload } = usePost(postId, userId);
  const [savedLocal, setSavedLocal] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);

  const saved = savedLocal ?? post?.isSaved ?? false;

  const metaRestaurant = post?.seller.business_category === 'restaurant' ? (post.metadata as RestaurantMetadata) : null;
  const metaHotel = post?.seller.business_category === 'hotel' ? (post.metadata as HotelMetadata) : null;
  const metaRetail = post?.seller.business_category === 'retail' ? (post.metadata as RetailMetadata) : null;
  const metaService = post?.seller.business_category === 'service' ? (post.metadata as ServiceMetadata) : null;

  const openCall = () => {
    const phone = post?.seller.phone;
    if (!phone) return;
    void Linking.openURL(`tel:${phone.replace(/\s/g, '')}`);
  };
  const openWa = () => {
    const wa = post?.seller.whatsapp ?? post?.seller.phone;
    if (!wa) return;
    const digits = wa.replace(/\D/g, '');
    const n = digits.startsWith('0') ? `251${digits.slice(1)}` : digits;
    void Linking.openURL(`https://wa.me/${n}`);
  };

  const onToggleSave = async () => {
    if (!userId || !post) return;
    setSaving(true);
    const prev = saved;
    setSavedLocal(!prev);
    try {
      const next = await toggleSave(userId, post.id);
      setSavedLocal(next);
    } catch {
      setSavedLocal(prev);
    } finally {
      setSaving(false);
      await reload();
    }
  };

  if (!postId || loading || !post) {
    return (
      <SafeScreen>
        <Text className="text-textMuted px-4 pt-6">Loading…</Text>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen>
      <View className="flex-1 relative">
        <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <ImageCarousel postId={post.id} urls={post.media.map((m) => m.url)} height={420} />
        <View className="px-4 pt-3 flex-row items-center justify-between">
          <Pressable className="flex-row items-center flex-1" onPress={() => router.push(`/seller/${post.seller.id}`)}>
            <Avatar uri={post.seller.avatar_url} name={post.seller.display_name} size={40} />
            <View className="ml-3">
              <View className="flex-row items-center">
                <Text className="text-text font-semibold">{post.seller.display_name}</Text>
                <View className="ml-1">
                  <VerifiedBadge status={post.seller.verification_status} size="sm" />
                </View>
              </View>
              <Text className="text-textMuted text-xs mt-1">{post.seller.business_category ?? ''}</Text>
            </View>
          </Pressable>
          <View className="flex-row gap-2">
            {userId === post.seller_id ? (
              <Button title="Edit" variant="ghost" onPress={() => router.push(`/post/edit/${post.id}`)} />
            ) : null}
            <Button title="Share" variant="ghost" onPress={() => void sharePost(post.id, post.title)} />
            <Button title={saved ? 'Saved' : 'Save'} variant="outline" loading={saving} onPress={() => void onToggleSave()} />
          </View>
        </View>

        <Text className="text-text text-2xl font-bold px-4 mt-3">{post.title}</Text>
        {post.price != null ? (
          <Text className="text-cyan text-lg px-4 mt-2">
            {post.price.toFixed(2)} {post.currency}
          </Text>
        ) : null}
        <Text className="text-textMuted px-4 mt-3">{post.description ?? ''}</Text>

        <View className="px-4 mt-3 flex-row gap-4">
          <Text className="text-textMuted">Views: {post.view_count}</Text>
          <Text className="text-textMuted">Saves: {post.saves_count}</Text>
        </View>

        {metaRestaurant ? (
          <View className="px-4 mt-4">
            <Text className="text-text font-semibold">Details</Text>
            <Text className="text-textMuted mt-1">Cuisine: {metaRestaurant.cuisine ?? '—'}</Text>
            <Text className="text-textMuted mt-1">Spicy: {String(metaRestaurant.spicyLevel ?? '—')}</Text>
            <Text className="text-textMuted mt-1">Serves: {String(metaRestaurant.serves ?? '—')}</Text>
            <Text className="text-textMuted mt-1">Dietary: {(metaRestaurant.dietary ?? []).join(', ') || '—'}</Text>
          </View>
        ) : null}
        {metaHotel ? (
          <View className="px-4 mt-4">
            <Text className="text-text font-semibold">Details</Text>
            <Text className="text-textMuted mt-1">Room: {metaHotel.roomType ?? '—'}</Text>
            <Text className="text-textMuted mt-1">Check-in/out: {metaHotel.checkIn ?? '—'} / {metaHotel.checkOut ?? '—'}</Text>
            <Text className="text-textMuted mt-1">Amenities: {(metaHotel.amenities ?? []).join(', ') || '—'}</Text>
          </View>
        ) : null}
        {metaRetail ? (
          <View className="px-4 mt-4">
            <Text className="text-text font-semibold">Details</Text>
            <Text className="text-textMuted mt-1">SKU: {metaRetail.sku ?? '—'}</Text>
            <Text className="text-textMuted mt-1">Stock: {metaRetail.stockStatus ?? '—'}</Text>
            <Text className="text-textMuted mt-1">Sizes: {(metaRetail.sizes ?? []).join(', ') || '—'}</Text>
            <Text className="text-textMuted mt-1">Colors: {(metaRetail.colors ?? []).join(', ') || '—'}</Text>
          </View>
        ) : null}
        {metaService ? (
          <View className="px-4 mt-4">
            <Text className="text-text font-semibold">Details</Text>
            <Text className="text-textMuted mt-1">Duration (hrs): {String(metaService.durationHours ?? '—')}</Text>
            <Text className="text-textMuted mt-1">Area: {metaService.serviceArea ?? '—'}</Text>
            <Text className="text-textMuted mt-1">Days: {(metaService.availabilityDays ?? []).join(', ') || '—'}</Text>
          </View>
        ) : null}

        <Text className="text-text font-semibold px-4 mt-6">More from this seller</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }}>
          {related.map((item) => (
            <Pressable key={item.id} onPress={() => router.push(`/post/${item.id}`)} className="mr-3 w-40">
              <Image source={{ uri: item.media[0]?.url }} className="h-40 w-40 rounded-xl border border-border" />
              <Text numberOfLines={1} className="text-text mt-2">
                {item.title}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        </ScrollView>

        <View className="absolute left-0 right-0 bottom-0 border-t border-border bg-background px-4 py-3 flex-row gap-3">
          <View className="flex-1">
            <Button title="Call Seller" onPress={openCall} />
          </View>
          <View className="flex-1">
            <Button title="WhatsApp" variant="outline" onPress={openWa} />
          </View>
        </View>
      </View>
    </SafeScreen>
  );
}
