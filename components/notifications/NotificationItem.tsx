import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { Notification } from '../../types';
import { formatRelativeTime } from '../../lib/utils';
import { useNotificationStore } from '../../stores/notificationStore';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { followSeller, getSellerProfile } from '../../lib/services/sellerService';
import { useEffect, useState } from 'react';

export function NotificationItem(props: { item: Notification }): React.ReactElement {
  const router = useRouter();
  const markOne = useNotificationStore((s) => s.actions.markOneRead);
  const onPress = () => void markOne(props.item.id);

  if (props.item.type === 'verification_approved') {
    return (
      <Pressable onPress={onPress} className="flex-row items-start px-4 py-3 border-b border-border">
        <Ionicons name="checkmark-circle" size={22} color="#00FF88" />
        <View className="ml-3 flex-1">
          <Text className="text-text font-semibold">Verified</Text>
          <Text className="text-textMuted text-sm mt-1">{props.item.message}</Text>
          <Text className="text-textFaint text-xs mt-2">{formatRelativeTime(props.item.created_at)}</Text>
        </View>
      </Pressable>
    );
  }
  if (props.item.type === 'verification_rejected') {
    return (
      <Pressable onPress={onPress} className="flex-row items-start px-4 py-3 border-b border-border">
        <Ionicons name="close-circle" size={22} color="#FF4444" />
        <View className="ml-3 flex-1">
          <Text className="text-text font-semibold">Verification update</Text>
          <Text className="text-textMuted text-sm mt-1">{props.item.message}</Text>
          <View className="mt-3">
            <Button title="Reapply" variant="outline" onPress={() => router.push('/verification/apply')} />
          </View>
          <Text className="text-textFaint text-xs mt-2">{formatRelativeTime(props.item.created_at)}</Text>
        </View>
      </Pressable>
    );
  }
  if (props.item.type === 'new_post_from_following' && props.item.post_id) {
    return (
      <Pressable
        onPress={() => {
          onPress();
          router.push(`/post/${props.item.post_id}`);
        }}
        className="px-4 py-3 border-b border-border flex-row items-center"
      >
        <Ionicons name="images-outline" size={22} color="#00FFFF" />
        <View className="ml-3 flex-1">
          <Text className="text-text">{props.item.message}</Text>
          <Text className="text-textFaint text-xs mt-2">{formatRelativeTime(props.item.created_at)}</Text>
        </View>
      </Pressable>
    );
  }
  if (props.item.type === 'post_saved' && props.item.post_id) {
    return (
      <Pressable
        onPress={() => {
          onPress();
          router.push(`/post/${props.item.post_id}`);
        }}
        className="px-4 py-3 border-b border-border flex-row items-center"
      >
        <Ionicons name="bookmark-outline" size={22} color="#00FFFF" />
        <View className="ml-3 flex-1">
          <Text className="text-text">{props.item.message}</Text>
          <Text className="text-textFaint text-xs mt-2">{formatRelativeTime(props.item.created_at)}</Text>
        </View>
      </Pressable>
    );
  }
  if (props.item.type === 'new_follower' && props.item.sender_id) {
    return (
      <NewFollowerRow item={props.item} onMark={onPress} />
    );
  }
  return (
    <Pressable onPress={onPress} className="px-4 py-3 border-b border-border">
      <Text className="text-text">{props.item.message}</Text>
      <Text className="text-textFaint text-xs mt-2">{formatRelativeTime(props.item.created_at)}</Text>
    </Pressable>
  );
}

function NewFollowerRow(props: { item: Notification; onMark: () => void }): React.ReactElement {
  const router = useRouter();
  const [name, setName] = useState('Member');
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (!props.item.sender_id) return;
      const p = await getSellerProfile(props.item.sender_id);
      if (!cancelled && p) setName(p.display_name);
    })();
    return () => {
      cancelled = true;
    };
  }, [props.item.sender_id]);
  return (
    <View className="flex-row items-center px-4 py-3 border-b border-border">
      <Pressable
        className="flex-row items-center flex-1"
        onPress={() => {
          props.onMark();
          if (props.item.sender_id) router.push(`/seller/${props.item.sender_id}`);
        }}
      >
        <Avatar name={name} size={40} />
        <View className="ml-3 flex-1">
          <Text className="text-text font-semibold">{name}</Text>
          <Text className="text-textMuted text-sm mt-1">started following you</Text>
          <Text className="text-textFaint text-xs mt-2">{formatRelativeTime(props.item.created_at)}</Text>
        </View>
      </Pressable>
      <Button
        title="Follow back"
        variant="outline"
        onPress={async () => {
          const { data } = await supabase.auth.getSession();
          const me = data.session?.user.id;
          if (!me || !props.item.sender_id) return;
          await followSeller(me, props.item.sender_id);
          props.onMark();
        }}
      />
    </View>
  );
}
