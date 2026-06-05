import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ScrollView, Text, View } from 'react-native';
import * as ImageManipulator from 'expo-image-manipulator';
import { useRouter } from 'expo-router';
import type { BusinessCategory, PostMetadata } from '../../types';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { StudioImagePicker } from './ImagePicker';
import { buildPostMediaFromUrls, uploadPublicImageFromUri } from '../../lib/storage';
import { createPost } from '../../lib/services/postService';

const baseSchema = z.object({
  title: z.string().min(2),
  price: z.string().min(1),
  currency: z.enum(['ETB', 'USD']),
  description: z.string().optional(),
  category: z.string().optional(),
});

type Base = z.infer<typeof baseSchema>;

export function PostForm(props: { sellerId: string; businessCategory: BusinessCategory | null }): React.ReactElement {
  const router = useRouter();
  const form = useForm<Base>({
    resolver: zodResolver(baseSchema),
    defaultValues: { currency: 'ETB' },
  });
  const [uris, setUris] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);

  const cat = props.businessCategory ?? 'other';

  const [restaurant, setRestaurant] = useState({ cuisine: '', spicy: '3', serves: '2', dietary: '' });
  const [hotel, setHotel] = useState({ roomType: '', checkIn: '14:00', checkOut: '12:00', amenities: '' });
  const [retail, setRetail] = useState({ sku: '', stock: 'in_stock', sizes: '', colors: '' });
  const [service, setService] = useState({ duration: '2', area: '', days: 'Mon,Tue,Wed' });

  const metadata: PostMetadata = useMemo(() => {
    if (cat === 'restaurant') {
      return {
        cuisine: restaurant.cuisine,
        spicyLevel: Number(restaurant.spicy),
        serves: Number(restaurant.serves),
        dietary: restaurant.dietary
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
    }
    if (cat === 'hotel') {
      return {
        roomType: hotel.roomType,
        checkIn: hotel.checkIn,
        checkOut: hotel.checkOut,
        amenities: hotel.amenities
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
    }
    if (cat === 'retail') {
      return {
        sku: retail.sku,
        stockStatus: retail.stock,
        sizes: retail.sizes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        colors: retail.colors
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
    }
    if (cat === 'service') {
      return {
        durationHours: Number(service.duration),
        serviceArea: service.area,
        availabilityDays: service.days
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
    }
    return {};
  }, [cat, hotel, restaurant, retail, service]);

  const onSubmit = form.handleSubmit(async (values) => {
    if (uris.length === 0) return;
    setBusy(true);
    setProgress(0);
    try {
      const urls: string[] = [];
      let i = 0;
      for (const uri of uris) {
        const manipulated = await ImageManipulator.manipulateAsync(
          uri,
          [{ resize: { width: 1200 } }],
          { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
        );
        const path = `${props.sellerId}/${Date.now()}-${i}.jpg`;
        const url = await uploadPublicImageFromUri('post-images', path, manipulated.uri, 'image/jpeg');
        urls.push(url);
        i += 1;
        setProgress(Math.round((i / uris.length) * 100));
      }
      const media = buildPostMediaFromUrls(urls);
      await createPost({
        seller_id: props.sellerId,
        title: values.title,
        price: Number(values.price),
        currency: values.currency,
        description: values.description ?? null,
        category: values.category ?? cat,
        tags: null,
        media,
        metadata,
        is_available: true,
      });
      router.replace('/(tabs)/feed');
    } finally {
      setBusy(false);
    }
  });

  return (
    <ScrollView className="flex-1 px-4 pb-10">
      <StudioImagePicker uris={uris} onChange={setUris} />
      <Controller
        control={form.control}
        name="title"
        render={({ field }) => (
          <Input label="Title" value={field.value ?? ''} onChangeText={field.onChange} error={form.formState.errors.title?.message} />
        )}
      />
      <Controller
        control={form.control}
        name="price"
        render={({ field }) => (
          <Input
            label="Price"
            value={field.value ?? ''}
            onChangeText={field.onChange}
            keyboardType="numeric"
            error={form.formState.errors.price?.message}
          />
        )}
      />
      <Text className="text-textMuted text-sm mb-2">Currency</Text>
      <Controller
        control={form.control}
        name="currency"
        render={({ field }) => (
          <View className="flex-row gap-2 mb-3">
            {(['ETB', 'USD'] as const).map((c) => (
              <Button key={c} title={c} variant={field.value === c ? 'primary' : 'outline'} onPress={() => field.onChange(c)} />
            ))}
          </View>
        )}
      />
      <Controller
        control={form.control}
        name="description"
        render={({ field }) => <Input label="Description" value={field.value ?? ''} onChangeText={field.onChange} multiline />}
      />
      <Controller
        control={form.control}
        name="category"
        render={({ field }) => (
          <Input label="Listing category (optional)" value={field.value ?? ''} onChangeText={field.onChange} />
        )}
      />

      {cat === 'restaurant' ? (
        <View className="mt-2">
          <Text className="text-text font-semibold mb-2">Restaurant details</Text>
          <Input label="Cuisine type" value={restaurant.cuisine} onChangeText={(t) => setRestaurant((s) => ({ ...s, cuisine: t }))} />
          <Input label="Spicy level (1-5)" value={restaurant.spicy} onChangeText={(t) => setRestaurant((s) => ({ ...s, spicy: t }))} keyboardType="numeric" />
          <Input label="Serves (people)" value={restaurant.serves} onChangeText={(t) => setRestaurant((s) => ({ ...s, serves: t }))} keyboardType="numeric" />
          <Input label="Dietary tags (comma separated)" value={restaurant.dietary} onChangeText={(t) => setRestaurant((s) => ({ ...s, dietary: t }))} />
        </View>
      ) : null}

      {cat === 'hotel' ? (
        <View className="mt-2">
          <Text className="text-text font-semibold mb-2">Hotel details</Text>
          <Input label="Room type" value={hotel.roomType} onChangeText={(t) => setHotel((s) => ({ ...s, roomType: t }))} />
          <Input label="Check-in" value={hotel.checkIn} onChangeText={(t) => setHotel((s) => ({ ...s, checkIn: t }))} />
          <Input label="Check-out" value={hotel.checkOut} onChangeText={(t) => setHotel((s) => ({ ...s, checkOut: t }))} />
          <Input label="Amenities (comma separated)" value={hotel.amenities} onChangeText={(t) => setHotel((s) => ({ ...s, amenities: t }))} />
        </View>
      ) : null}

      {cat === 'retail' ? (
        <View className="mt-2">
          <Text className="text-text font-semibold mb-2">Retail details</Text>
          <Input label="SKU" value={retail.sku} onChangeText={(t) => setRetail((s) => ({ ...s, sku: t }))} />
          <Input label="Stock status" value={retail.stock} onChangeText={(t) => setRetail((s) => ({ ...s, stock: t }))} />
          <Input label="Sizes (comma separated)" value={retail.sizes} onChangeText={(t) => setRetail((s) => ({ ...s, sizes: t }))} />
          <Input label="Colors (comma separated)" value={retail.colors} onChangeText={(t) => setRetail((s) => ({ ...s, colors: t }))} />
        </View>
      ) : null}

      {cat === 'service' ? (
        <View className="mt-2">
          <Text className="text-text font-semibold mb-2">Service details</Text>
          <Input label="Duration (hours)" value={service.duration} onChangeText={(t) => setService((s) => ({ ...s, duration: t }))} keyboardType="numeric" />
          <Input label="Service area" value={service.area} onChangeText={(t) => setService((s) => ({ ...s, area: t }))} />
          <Input label="Availability days (comma)" value={service.days} onChangeText={(t) => setService((s) => ({ ...s, days: t }))} />
        </View>
      ) : null}

      {busy ? (
        <View className="h-2 rounded-full bg-surface border border-border mt-4 overflow-hidden">
          <View className="h-full bg-cyan" style={{ width: `${progress}%` }} />
        </View>
      ) : null}

      <View className="mt-4">
        <Button title="Publish post" loading={busy} onPress={() => void onSubmit()} disabled={uris.length === 0} />
      </View>
    </ScrollView>
  );
}
