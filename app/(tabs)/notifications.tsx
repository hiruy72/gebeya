import { useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { NotificationItem } from '../../components/notifications/NotificationItem';
import { Button } from '../../components/ui/Button';
import { useNotificationStore } from '../../stores/notificationStore';
import type { Notification } from '../../types';

export default function NotificationsScreen(): React.ReactElement {
  const notifications = useNotificationStore((s) => s.notifications);
  const markAllRead = useNotificationStore((s) => s.actions.markAllRead);
  const loadNotifications = useNotificationStore((s) => s.actions.loadNotifications);
  const [refreshing, setRefreshing] = useState(false);

  return (
    <SafeScreen>
      <View className="px-4 py-3 border-b border-border flex-row items-center justify-between">
        <Button title="Mark all read" variant="outline" onPress={() => void markAllRead()} />
      </View>
      <FlatList
        data={notifications}
        keyExtractor={(n: Notification) => n.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadNotifications().finally(() => setRefreshing(false));
            }}
            tintColor="#00FFFF"
          />
        }
        renderItem={({ item }: { item: Notification }) => <NotificationItem item={item} />}
        ListEmptyComponent={
          <View className="px-6 pt-10">
            <Button title="Reload" onPress={() => void loadNotifications()} />
          </View>
        }
      />
    </SafeScreen>
  );
}
