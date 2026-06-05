import type { Notification } from '../../types';
import * as notificationRepo from '../repositories/notificationRepository';

export async function getNotifications(userId: string): Promise<Notification[]> {
  return notificationRepo.findNotifications(userId);
}

export async function markNotificationsRead(userId: string): Promise<void> {
  await notificationRepo.markAllRead(userId);
}

export async function markNotificationReadOne(userId: string, id: string): Promise<void> {
  await notificationRepo.markOneRead(userId, id);
}
