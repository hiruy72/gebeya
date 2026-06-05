import { supabase } from '../supabase';
import type { MediaItem, WebPost, WebProfile } from './types';

function parseMedia(raw: unknown): MediaItem[] {
  if (!Array.isArray(raw)) return [];
  const out: MediaItem[] = [];
  raw.forEach((item, index) => {
    if (typeof item !== 'object' || item === null) return;
    const rec = item as Record<string, unknown>;
    const url = typeof rec.url === 'string' ? rec.url : '';
    if (!url) return;
    out.push({
      url,
      width: typeof rec.width === 'number' ? rec.width : undefined,
      height: typeof rec.height === 'number' ? rec.height : undefined,
      order: typeof rec.order === 'number' ? rec.order : index,
    });
  });
  return out.sort((a, b) => a.order - b.order);
}

function mapProfile(row: Record<string, unknown>): WebProfile {
  return {
    id: String(row.id),
    username: String(row.username),
    display_name: String(row.display_name),
    bio: row.bio == null ? null : String(row.bio),
    business_category: row.business_category == null ? null : String(row.business_category),
    phone: row.phone == null ? null : String(row.phone),
    whatsapp: row.whatsapp == null ? null : String(row.whatsapp),
    avatar_url: row.avatar_url == null ? null : String(row.avatar_url),
    verification_status: row.verification_status as WebProfile['verification_status'],
    followers_count: Number(row.followers_count ?? 0),
    posts_count: Number(row.posts_count ?? 0),
  };
}

function mapFeedPost(row: Record<string, unknown>): WebPost {
  const sellerRaw = row.seller;
  const seller =
    sellerRaw && typeof sellerRaw === 'object' && !Array.isArray(sellerRaw)
      ? mapProfile(sellerRaw as Record<string, unknown>)
      : {
          id: String(row.seller_id),
          username: 'seller',
          display_name: 'Seller',
          bio: null,
          business_category: null,
          phone: null,
          whatsapp: null,
          avatar_url: null,
          verification_status: 'unverified' as const,
          followers_count: 0,
          posts_count: 0,
        };

  return {
    id: String(row.id),
    seller_id: String(row.seller_id),
    title: String(row.title),
    price: row.price == null ? null : Number(row.price),
    currency: String(row.currency ?? 'ETB'),
    description: row.description == null ? null : String(row.description),
    media: parseMedia(row.media),
    created_at: String(row.created_at),
    seller,
  };
}

export async function fetchPublicFeed(page = 0, limit = 24): Promise<WebPost[]> {
  const { data: sellers, error: sellerErr } = await supabase
    .from('profiles')
    .select('id')
    .eq('is_seller', true)
    .eq('verification_status', 'verified');
  if (sellerErr) throw sellerErr;
  const sellerIds = (sellers ?? []).map((s) => String((s as { id: string }).id));
  if (sellerIds.length === 0) return [];

  const from = page * limit;
  const to = from + limit - 1;
  const { data, error } = await supabase
    .from('posts')
    .select('*, seller:profiles(*)')
    .in('seller_id', sellerIds)
    .eq('is_available', true)
    .order('created_at', { ascending: false })
    .range(from, to);
  if (error) throw error;
  return (data ?? []).map((row) => mapFeedPost(row as Record<string, unknown>));
}

export async function fetchSellerByUsername(username: string): Promise<WebProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .eq('is_seller', true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return mapProfile(data as Record<string, unknown>);
}

export async function fetchSellerPosts(sellerId: string): Promise<WebPost[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('*, seller:profiles(*)')
    .eq('seller_id', sellerId)
    .eq('is_available', true)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => mapFeedPost(row as Record<string, unknown>));
}
