import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { supabase } from './supabase';

/** Remote push is not available in Expo Go (SDK 53+). Avoid loading expo-notifications at import time. */
function isPushSupported(): boolean {
  if (Platform.OS === 'web') return false;
  return Constants.appOwnership !== 'expo';
}

async function getNotificationsModule() {
  if (!isPushSupported()) return null;
  try {
    return await import('expo-notifications');
  } catch {
    return null;
  }
}

let handlerConfigured = false;

async function ensureNotificationHandler(): Promise<void> {
  if (handlerConfigured || !isPushSupported()) return;
  const Notifications = await getNotificationsModule();
  if (!Notifications) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: false,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  handlerConfigured = true;
}

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (!isPushSupported()) return null;
  const Notifications = await getNotificationsModule();
  if (!Notifications) return null;

  await ensureNotificationHandler();

  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') return null;

    const extra = Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined;
    const projectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID ?? extra?.eas?.projectId;
    const token = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    return token.data;
  } catch {
    return null;
  }
}

export async function saveExpoPushTokenToProfile(userId: string, token: string | null): Promise<void> {
  if (!token) return;
  const { error } = await supabase.from('profiles').update({ expo_push_token: token }).eq('id', userId);
  if (error) throw error;
}

export async function sendPushNotification(
  expoPushToken: string,
  title: string,
  body: string,
  data?: Record<string, string>
): Promise<void> {
  await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: expoPushToken,
      title,
      body,
      data: data ?? {},
      sound: 'default',
    }),
  });
}
