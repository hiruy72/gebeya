import type { Profile } from '../../types';
import { supabase } from '../supabase';
import { mapProfile } from './mappers';

export async function findProfileById(id: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return mapProfile(data as Record<string, unknown>);
}

export async function isUsernameAvailable(username: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id')
    .eq('username', username)
    .maybeSingle();
  if (error) throw error;
  return data == null;
}

export async function insertProfile(profile: Profile): Promise<void> {
  const { error } = await supabase.from('profiles').insert({
    id: profile.id,
    username: profile.username,
    display_name: profile.display_name,
    bio: profile.bio,
    business_category: profile.business_category,
    phone: profile.phone,
    whatsapp: profile.whatsapp,
    email: profile.email,
    location_data: profile.location_data,
    avatar_url: profile.avatar_url,
    header_url: profile.header_url,
    is_seller: profile.is_seller,
    is_admin: profile.is_admin,
    verification_status: profile.verification_status,
  });
  if (error) throw error;
}

export async function updateProfile(
  userId: string,
  patch: Partial<
    Pick<
      Profile,
      | 'display_name'
      | 'bio'
      | 'business_category'
      | 'phone'
      | 'whatsapp'
      | 'avatar_url'
      | 'header_url'
      | 'location_data'
      | 'email'
    >
  >
): Promise<void> {
  const { error } = await supabase.from('profiles').update(patch).eq('id', userId);
  if (error) throw error;
}

export async function findVerifiedSellerIds(
  category: Profile['business_category'] | 'all'
): Promise<string[]> {
  let q = supabase
    .from('profiles')
    .select('id')
    .eq('is_seller', true)
    .eq('verification_status', 'verified');
  if (category !== 'all') {
    q = q.eq('business_category', category);
  }
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []).map((r) => String((r as { id: string }).id));
}

export async function searchSellerProfiles(
  query: string,
  category: Profile['business_category'] | 'all',
  limit = 30
): Promise<Profile[]> {
  let q = supabase
    .from('profiles')
    .select('*')
    .eq('is_seller', true)
    .or(`display_name.ilike.%${query}%,username.ilike.%${query}%`);
  if (category !== 'all') {
    q = q.eq('business_category', category);
  }
  const { data, error } = await q.order('followers_count', { ascending: false }).limit(limit);
  if (error) throw error;
  return (data ?? []).map((r) => mapProfile(r as Record<string, unknown>));
}

export async function setVerificationPending(sellerId: string): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({
      verification_status: 'pending',
      verification_submitted_at: new Date().toISOString(),
    })
    .eq('id', sellerId);
  if (error) throw error;
}
