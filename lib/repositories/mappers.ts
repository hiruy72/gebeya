import type { FeedPost, Notification, Post, Profile, VerificationRequest } from '../../types';
import { parseMediaJson } from '../utils';

export function mapProfile(row: Record<string, unknown>): Profile {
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

export function mapPost(row: Record<string, unknown>): Post {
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

export function mapVerificationRequest(row: Record<string, unknown>): VerificationRequest {
  return {
    id: String(row.id),
    seller_id: String(row.seller_id),
    business_name: String(row.business_name),
    business_category: String(row.business_category),
    business_registration_number:
      row.business_registration_number == null ? null : String(row.business_registration_number),
    owner_full_name: String(row.owner_full_name),
    owner_id_type: row.owner_id_type as VerificationRequest['owner_id_type'],
    owner_id_number: String(row.owner_id_number),
    business_license_url: row.business_license_url == null ? null : String(row.business_license_url),
    owner_id_front_url: row.owner_id_front_url == null ? null : String(row.owner_id_front_url),
    owner_id_back_url: row.owner_id_back_url == null ? null : String(row.owner_id_back_url),
    selfie_with_id_url: row.selfie_with_id_url == null ? null : String(row.selfie_with_id_url),
    address: String(row.address),
    city: String(row.city),
    status: row.status as VerificationRequest['status'],
    admin_notes: row.admin_notes == null ? null : String(row.admin_notes),
    reviewed_by: row.reviewed_by == null ? null : String(row.reviewed_by),
    submitted_at: String(row.submitted_at),
    reviewed_at: row.reviewed_at == null ? null : String(row.reviewed_at),
  };
}

export function mapNotification(row: Record<string, unknown>): Notification {
  return {
    id: String(row.id),
    recipient_id: String(row.recipient_id),
    sender_id: row.sender_id == null ? null : String(row.sender_id),
    type: row.type as Notification['type'],
    post_id: row.post_id == null ? null : String(row.post_id),
    message: String(row.message),
    is_read: Boolean(row.is_read),
    created_at: String(row.created_at),
  };
}

export function toFeedPost(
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
