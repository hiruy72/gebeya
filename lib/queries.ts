import type {
  AdminDashboardStats,
  FeedPost,
  Notification,
  Post,
  Profile,
  VerificationRequest,
} from '../types';
import { parseMediaJson } from './utils';
import { supabase } from './supabase';

function mapProfile(row: Record<string, unknown>): Profile {
  return {
    id: String(row.id),
    username: String(row.username),
    display_name: String(row.display_name),
    bio: row.bio == null ? null : String(row.bio),
    business_category: (row.business_category as Profile['business_category']) ?? null,
    phone: row.phone == null ? null : String(row.phone),
    whatsapp: row.whatsapp == null ? null : String(row.whatsapp),
    email: row.email == null ? null : String(row.email),
    location_data: (row.location_data as Profile['location_data']) ?? null,
    avatar_url: row.avatar_url == null ? null : String(row.avatar_url),
    header_url: row.header_url == null ? null : String(row.header_url),
    is_seller: Boolean(row.is_seller),
    is_admin: Boolean(row.is_admin),
    verification_status: row.verification_status as Profile['verification_status'],
    verification_submitted_at:
      row.verification_submitted_at == null ? null : String(row.verification_submitted_at),
    verification_reviewed_at:
      row.verification_reviewed_at == null ? null : String(row.verification_reviewed_at),
    verification_rejection_reason:
      row.verification_rejection_reason == null ? null : String(row.verification_rejection_reason),
    expo_push_token: row.expo_push_token == null ? null : String(row.expo_push_token),
    followers_count: Number(row.followers_count ?? 0),
    following_count: Number(row.following_count ?? 0),
    posts_count: Number(row.posts_count ?? 0),
    created_at: String(row.created_at),
  };
}

function mapPost(row: Record<string, unknown>): Post {
  return {
    id: String(row.id),
    seller_id: String(row.seller_id),
    title: String(row.title),
    price: row.price == null ? null : Number(row.price),
    currency: String(row.currency ?? 'ETB'),
    description: row.description == null ? null : String(row.description),
    category: row.category == null ? null : String(row.category),
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : null,
    media: parseMediaJson(row.media),
    metadata: (row.metadata as Post['metadata']) ?? {},
    is_available: Boolean(row.is_available ?? true),
    view_count: Number(row.view_count ?? 0),
    saves_count: Number(row.saves_count ?? 0),
    created_at: String(row.created_at),
  };
}

async function getFollowingIds(userId: string): Promise<string[]> {
  const { data, error } = await supabase.from('follows').select('following_id').eq('follower_id', userId);
  if (error) throw error;
  return (data ?? []).map((r) => String((r as { following_id: string }).following_id));
}

async function getSavedPostIds(userId: string): Promise<Set<string>> {
  const { data, error } = await supabase.from('saves').select('post_id').eq('user_id', userId);
  if (error) throw error;
  return new Set((data ?? []).map((r) => String((r as { post_id: string }).post_id)));
}

async function getVerifiedSellerIds(
  category: Profile['business_category'] | 'all'
): Promise<string[]> {
  let q = supabase.from('profiles').select('id').eq('is_seller', true).eq('verification_status', 'verified');
  if (category !== 'all') {
    q = q.eq('business_category', category);
  }
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []).map((r) => String((r as { id: string }).id));
}

function toFeedPost(
  postRow: Record<string, unknown>,
  sellerRow: Record<string, unknown>,
  following: Set<string>,
  saved: Set<string>
): FeedPost {
  const post = mapPost(postRow);
  const seller = mapProfile(sellerRow);
  return {
    ...post,
    seller,
    isFollowing: following.has(seller.id),
    isSaved: saved.has(post.id),
  };
}

export async function getForYouFeed(
  userId: string | null,
  page: number,
  limit: number
): Promise<FeedPost[]> {
  const sellerIds = await getVerifiedSellerIds('all');
  if (sellerIds.length === 0) return [];
  const from = page * limit;
  const to = from + limit - 1;
  const { data, error } = await supabase
    .from('posts')
    .select(
      `
      *,
      seller:profiles(*)
    `
    )
    .in('seller_id', sellerIds)
    .order('created_at', { ascending: false })
    .range(from, to);
  if (error) throw error;
  const following = userId ? new Set(await getFollowingIds(userId)) : new Set<string>();
  const saved = userId ? await getSavedPostIds(userId) : new Set<string>();
  return (data ?? []).map((row) => {
    const rec = row as Record<string, unknown>;
    const seller = rec.seller as Record<string, unknown>;
    return toFeedPost(rec, seller, following, saved);
  });
}

export async function getFollowingFeed(
  userId: string,
  page: number,
  limit: number
): Promise<FeedPost[]> {
  const ids = await getFollowingIds(userId);
  if (ids.length === 0) return [];
  const from = page * limit;
  const to = from + limit - 1;
  const { data, error } = await supabase
    .from('posts')
    .select(
      `
      *,
      seller:profiles(*)
    `
    )
    .in('seller_id', ids)
    .order('created_at', { ascending: false })
    .range(from, to);
  if (error) throw error;
  const following = new Set(ids);
  const saved = await getSavedPostIds(userId);
  return (data ?? []).map((row) => {
    const rec = row as Record<string, unknown>;
    const seller = rec.seller as Record<string, unknown>;
    return toFeedPost(rec, seller, following, saved);
  });
}

export async function getSellerProfile(id: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return mapProfile(data as Record<string, unknown>);
}

export async function getSellerPosts(sellerId: string): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('seller_id', sellerId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => mapPost(r as Record<string, unknown>));
}

export async function getPostById(
  id: string,
  viewerId: string | null
): Promise<{ post: FeedPost; related: Post[] } | null> {
  const { data, error } = await supabase
    .from('posts')
    .select(
      `
      *,
      seller:profiles(*)
    `
    )
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const rec = data as Record<string, unknown>;
  const seller = rec.seller as Record<string, unknown>;
  const following = viewerId ? new Set(await getFollowingIds(viewerId)) : new Set<string>();
  const saved = viewerId ? await getSavedPostIds(viewerId) : new Set<string>();
  const feedPost = toFeedPost(rec, seller, following, saved);
  await supabase
    .from('posts')
    .update({ view_count: feedPost.view_count + 1 })
    .eq('id', id);
  const { data: rel, error: relErr } = await supabase
    .from('posts')
    .select('*')
    .eq('seller_id', feedPost.seller_id)
    .neq('id', id)
    .order('created_at', { ascending: false })
    .limit(6);
  if (relErr) throw relErr;
  return {
    post: { ...feedPost, view_count: feedPost.view_count + 1 },
    related: (rel ?? []).map((r) => mapPost(r as Record<string, unknown>)),
  };
}

export async function searchPosts(
  query: string,
  category: Profile['business_category'] | 'all',
  page: number,
  limit: number,
  viewerId: string | null
): Promise<FeedPost[]> {
  const sellerIds = await getVerifiedSellerIds(category);
  if (sellerIds.length === 0) return [];
  const from = page * limit;
  const to = from + limit - 1;
  const q = supabase
    .from('posts')
    .select(
      `
      *,
      seller:profiles(*)
    `
    )
    .in('seller_id', sellerIds)
    .or(`title.ilike.%${query}%,description.ilike.%${query}%`);
  const { data, error } = await q.order('created_at', { ascending: false }).range(from, to);
  if (error) throw error;
  const following = viewerId ? new Set(await getFollowingIds(viewerId)) : new Set<string>();
  const saved = viewerId ? await getSavedPostIds(viewerId) : new Set<string>();
  return (data ?? []).map((row) => {
    const rec = row as Record<string, unknown>;
    const seller = rec.seller as Record<string, unknown>;
    return toFeedPost(rec, seller, following, saved);
  });
}

export async function searchSellers(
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

export async function followSeller(followerId: string, followingId: string): Promise<void> {
  const { error } = await supabase
    .from('follows')
    .insert({ follower_id: followerId, following_id: followingId });
  if (error) throw error;
}

export async function unfollowSeller(followerId: string, followingId: string): Promise<void> {
  const { error } = await supabase
    .from('follows')
    .delete()
    .eq('follower_id', followerId)
    .eq('following_id', followingId);
  if (error) throw error;
}

export async function checkIsFollowing(followerId: string, followingId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('follows')
    .select('id')
    .eq('follower_id', followerId)
    .eq('following_id', followingId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function getFollowersList(sellerId: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('follows')
    .select('follower:profiles!follows_follower_id_fkey(*)')
    .eq('following_id', sellerId);
  if (error) throw error;
  return (data ?? [])
    .map((r) => {
      const rec = r as { follower: unknown };
      const f = rec.follower;
      if (!f || typeof f !== 'object' || Array.isArray(f)) return null;
      return mapProfile(f as Record<string, unknown>);
    })
    .filter((p): p is Profile => p !== null);
}

export async function getFollowingList(userId: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('follows')
    .select('following:profiles!follows_following_id_fkey(*)')
    .eq('follower_id', userId);
  if (error) throw error;
  return (data ?? [])
    .map((r) => {
      const rec = r as { following: unknown };
      const f = rec.following;
      if (!f || typeof f !== 'object' || Array.isArray(f)) return null;
      return mapProfile(f as Record<string, unknown>);
    })
    .filter((p): p is Profile => p !== null);
}

export async function toggleSave(userId: string, postId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('saves')
    .select('id')
    .eq('user_id', userId)
    .eq('post_id', postId)
    .maybeSingle();
  if (error) throw error;
  if (data) {
    const { error: delErr } = await supabase.from('saves').delete().eq('user_id', userId).eq('post_id', postId);
    if (delErr) throw delErr;
    return false;
  }
  const { error: insErr } = await supabase.from('saves').insert({ user_id: userId, post_id: postId });
  if (insErr) throw insErr;
  return true;
}

export async function getSavedPosts(userId: string): Promise<FeedPost[]> {
  const { data, error } = await supabase
    .from('saves')
    .select(
      `
      post:posts(
        *,
        seller:profiles(*)
      )
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  const following = new Set(await getFollowingIds(userId));
  const saved = await getSavedPostIds(userId);
  return (data ?? [])
    .map((r) => {
      const rec = r as { post: unknown };
      const p = rec.post;
      if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
      const row = p as Record<string, unknown>;
      const sellerRaw = row.seller;
      if (!sellerRaw || typeof sellerRaw !== 'object' || Array.isArray(sellerRaw)) return null;
      return toFeedPost(row, sellerRaw as Record<string, unknown>, following, saved);
    })
    .filter((p): p is FeedPost => p !== null);
}

export type VerificationSubmitInput = Omit<
  VerificationRequest,
  'id' | 'status' | 'admin_notes' | 'reviewed_by' | 'submitted_at' | 'reviewed_at'
>;

export async function submitVerificationRequest(input: VerificationSubmitInput): Promise<void> {
  const { error } = await supabase.from('verification_requests').insert({
    seller_id: input.seller_id,
    business_name: input.business_name,
    business_category: input.business_category,
    business_registration_number: input.business_registration_number,
    owner_full_name: input.owner_full_name,
    owner_id_type: input.owner_id_type,
    owner_id_number: input.owner_id_number,
    business_license_url: input.business_license_url,
    owner_id_front_url: input.owner_id_front_url,
    owner_id_back_url: input.owner_id_back_url,
    selfie_with_id_url: input.selfie_with_id_url,
    address: input.address,
    city: input.city,
    status: 'pending',
  });
  if (error) throw error;
  const { error: pErr } = await supabase
    .from('profiles')
    .update({
      verification_status: 'pending',
      verification_submitted_at: new Date().toISOString(),
    })
    .eq('id', input.seller_id);
  if (pErr) throw pErr;
}

export async function getPendingVerifications(): Promise<(VerificationRequest & { seller: Profile })[]> {
  const { data, error } = await supabase
    .from('verification_requests')
    .select(
      `
      *,
      seller:profiles(*)
    `
    )
    .eq('status', 'pending')
    .order('submitted_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row) => {
    const rec = row as Record<string, unknown>;
    const seller = mapProfile(rec.seller as Record<string, unknown>);
    const vr: VerificationRequest = {
      id: String(rec.id),
      seller_id: String(rec.seller_id),
      business_name: String(rec.business_name),
      business_category: String(rec.business_category),
      business_registration_number:
        rec.business_registration_number == null ? null : String(rec.business_registration_number),
      owner_full_name: String(rec.owner_full_name),
      owner_id_type: rec.owner_id_type as VerificationRequest['owner_id_type'],
      owner_id_number: String(rec.owner_id_number),
      business_license_url: rec.business_license_url == null ? null : String(rec.business_license_url),
      owner_id_front_url: rec.owner_id_front_url == null ? null : String(rec.owner_id_front_url),
      owner_id_back_url: rec.owner_id_back_url == null ? null : String(rec.owner_id_back_url),
      selfie_with_id_url: rec.selfie_with_id_url == null ? null : String(rec.selfie_with_id_url),
      address: String(rec.address),
      city: String(rec.city),
      status: rec.status as VerificationRequest['status'],
      admin_notes: rec.admin_notes == null ? null : String(rec.admin_notes),
      reviewed_by: rec.reviewed_by == null ? null : String(rec.reviewed_by),
      submitted_at: String(rec.submitted_at),
      reviewed_at: rec.reviewed_at == null ? null : String(rec.reviewed_at),
    };
    return { ...vr, seller };
  });
}

export async function approveVerification(requestId: string, adminId: string): Promise<void> {
  const { error } = await supabase
    .from('verification_requests')
    .update({
      status: 'approved',
      reviewed_by: adminId,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', requestId);
  if (error) throw error;
}

export async function rejectVerification(
  requestId: string,
  adminId: string,
  reason: string
): Promise<void> {
  const { error } = await supabase
    .from('verification_requests')
    .update({
      status: 'rejected',
      reviewed_by: adminId,
      reviewed_at: new Date().toISOString(),
      admin_notes: reason,
    })
    .eq('id', requestId);
  if (error) throw error;
}

export async function getNotifications(userId: string): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('recipient_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => {
    const rec = r as Record<string, unknown>;
    return {
      id: String(rec.id),
      recipient_id: String(rec.recipient_id),
      sender_id: rec.sender_id == null ? null : String(rec.sender_id),
      type: rec.type as Notification['type'],
      post_id: rec.post_id == null ? null : String(rec.post_id),
      message: String(rec.message),
      is_read: Boolean(rec.is_read),
      created_at: String(rec.created_at),
    };
  });
}

export async function markNotificationsRead(userId: string): Promise<void> {
  const { error } = await supabase.from('notifications').update({ is_read: true }).eq('recipient_id', userId);
  if (error) throw error;
}

export async function markNotificationReadOne(userId: string, id: string): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('recipient_id', userId)
    .eq('id', id);
  if (error) throw error;
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const [u, s, v, p, pt] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('is_seller', true),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('verification_status', 'verified'),
    supabase.from('verification_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', todayStart.toISOString()),
  ]);
  if (u.error) throw u.error;
  if (s.error) throw s.error;
  if (v.error) throw v.error;
  if (p.error) throw p.error;
  if (pt.error) throw pt.error;
  return {
    totalUsers: u.count ?? 0,
    totalSellers: s.count ?? 0,
    verifiedSellers: v.count ?? 0,
    pendingVerifications: p.count ?? 0,
    postsToday: pt.count ?? 0,
  };
}

export async function getLatestVerificationRequestForSeller(
  sellerId: string
): Promise<VerificationRequest | null> {
  const { data, error } = await supabase
    .from('verification_requests')
    .select('*')
    .eq('seller_id', sellerId)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const rec = data as Record<string, unknown>;
  return {
    id: String(rec.id),
    seller_id: String(rec.seller_id),
    business_name: String(rec.business_name),
    business_category: String(rec.business_category),
    business_registration_number:
      rec.business_registration_number == null ? null : String(rec.business_registration_number),
    owner_full_name: String(rec.owner_full_name),
    owner_id_type: rec.owner_id_type as VerificationRequest['owner_id_type'],
    owner_id_number: String(rec.owner_id_number),
    business_license_url: rec.business_license_url == null ? null : String(rec.business_license_url),
    owner_id_front_url: rec.owner_id_front_url == null ? null : String(rec.owner_id_front_url),
    owner_id_back_url: rec.owner_id_back_url == null ? null : String(rec.owner_id_back_url),
    selfie_with_id_url: rec.selfie_with_id_url == null ? null : String(rec.selfie_with_id_url),
    address: String(rec.address),
    city: String(rec.city),
    status: rec.status as VerificationRequest['status'],
    admin_notes: rec.admin_notes == null ? null : String(rec.admin_notes),
    reviewed_by: rec.reviewed_by == null ? null : String(rec.reviewed_by),
    submitted_at: String(rec.submitted_at),
    reviewed_at: rec.reviewed_at == null ? null : String(rec.reviewed_at),
  };
}

export async function checkUsernameAvailable(username: string): Promise<boolean> {
  const { data, error } = await supabase.from('profiles').select('id').eq('username', username).maybeSingle();
  if (error) throw error;
  return data == null;
}

export async function createProfileRow(profile: Profile): Promise<void> {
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

export async function updateProfileRow(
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

export async function insertPostRow(
  post: Omit<Post, 'id' | 'created_at' | 'view_count' | 'saves_count'> & { id?: string }
): Promise<string> {
  const { data, error } = await supabase
    .from('posts')
    .insert({
      id: post.id,
      seller_id: post.seller_id,
      title: post.title,
      price: post.price,
      currency: post.currency,
      description: post.description,
      category: post.category,
      tags: post.tags,
      media: post.media,
      metadata: post.metadata,
      is_available: post.is_available,
    })
    .select('id')
    .single();
  if (error) throw error;
  return String((data as { id: string }).id);
}
