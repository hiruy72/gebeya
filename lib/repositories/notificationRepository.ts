import type { Notification } from '../../types';
import { supabase } from '../supabase';
import { mapNotification } from './mappers';

export async function findNotifications(userId: string): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('recipient_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => mapNotification(r as Record<string, unknown>));
}

export async function markAllRead(userId: string): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('recipient_id', userId);
  if (error) throw error;
}

export async function markOneRead(userId: string, id: string): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('recipient_id', userId)
    .eq('id', id);
  if (error) throw error;
}
