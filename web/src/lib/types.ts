export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export interface MediaItem {
  url: string;
  width?: number;
  height?: number;
  order: number;
}

export interface WebProfile {
  id: string;
  username: string;
  display_name: string;
  bio: string | null;
  business_category: string | null;
  phone: string | null;
  whatsapp: string | null;
  avatar_url: string | null;
  verification_status: VerificationStatus;
  followers_count: number;
  posts_count: number;
}

export interface WebPost {
  id: string;
  seller_id: string;
  title: string;
  price: number | null;
  currency: string;
  description: string | null;
  media: MediaItem[];
  created_at: string;
  seller: WebProfile;
}
