export type BusinessCategory = 'restaurant' | 'hotel' | 'retail' | 'service' | 'other';

export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export type VerificationRequestStatus = 'pending' | 'approved' | 'rejected';

export type OwnerIdType = 'national_id' | 'passport' | 'driving_license';

export type NotificationType =
  | 'new_follower'
  | 'post_saved'
  | 'verification_approved'
  | 'verification_rejected'
  | 'new_post_from_following';

export interface LocationData {
  city?: string;
  area?: string;
  lat?: number;
  lng?: number;
  address?: string;
}

export interface MediaItem {
  url: string;
  width?: number;
  height?: number;
  order: number;
}

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  bio: string | null;
  business_category: BusinessCategory | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  location_data: LocationData | null;
  avatar_url: string | null;
  header_url: string | null;
  is_seller: boolean;
  is_admin: boolean;
  verification_status: VerificationStatus;
  verification_submitted_at: string | null;
  verification_reviewed_at: string | null;
  verification_rejection_reason: string | null;
  expo_push_token: string | null;
  followers_count: number;
  following_count: number;
  posts_count: number;
  created_at: string;
}

export interface Post {
  id: string;
  seller_id: string;
  title: string;
  price: number | null;
  currency: string;
  description: string | null;
  category: string | null;
  tags: string[] | null;
  media: MediaItem[];
  metadata: PostMetadata;
  is_available: boolean;
  view_count: number;
  saves_count: number;
  created_at: string;
}

export interface RestaurantMetadata {
  cuisine?: string;
  spicyLevel?: number;
  serves?: number;
  dietary?: string[];
}

export interface HotelMetadata {
  roomType?: string;
  checkIn?: string;
  checkOut?: string;
  amenities?: string[];
}

export interface RetailMetadata {
  sku?: string;
  stockStatus?: string;
  sizes?: string[];
  colors?: string[];
}

export interface ServiceMetadata {
  durationHours?: number;
  serviceArea?: string;
  availabilityDays?: string[];
}

export type PostMetadata =
  | Record<string, unknown>
  | RestaurantMetadata
  | HotelMetadata
  | RetailMetadata
  | ServiceMetadata;

export interface Follow {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface Save {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
}

export interface Notification {
  id: string;
  recipient_id: string;
  sender_id: string | null;
  type: NotificationType;
  post_id: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface VerificationRequest {
  id: string;
  seller_id: string;
  business_name: string;
  business_category: string;
  business_registration_number: string | null;
  owner_full_name: string;
  owner_id_type: OwnerIdType | null;
  owner_id_number: string;
  business_license_url: string | null;
  owner_id_front_url: string | null;
  owner_id_back_url: string | null;
  selfie_with_id_url: string | null;
  address: string;
  city: string;
  status: VerificationRequestStatus;
  admin_notes: string | null;
  reviewed_by: string | null;
  submitted_at: string;
  reviewed_at: string | null;
}

export interface FeedPost extends Post {
  seller: Profile;
  isFollowing: boolean;
  isSaved: boolean;
}

export interface AuthState {
  sessionUserId: string | null;
  profile: Profile | null;
  initialized: boolean;
}

export type FeedTabKey = 'forYou' | 'following';

export interface FeedState {
  activeTab: FeedTabKey;
  setActiveTab: (tab: FeedTabKey) => void;
}

export interface FollowState {
  followingMap: Record<string, boolean>;
  followCountMap: Record<string, number>;
  actions: {
    follow: (sellerId: string) => Promise<void>;
    unfollow: (sellerId: string) => Promise<void>;
    checkIsFollowing: (sellerId: string) => Promise<void>;
    loadFollowingMap: (sellerIds: string[]) => Promise<void>;
    setLocalFollowing: (sellerId: string, value: boolean) => void;
    setLocalFollowerCount: (sellerId: string, count: number) => void;
  };
}

export interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  actions: {
    loadNotifications: () => Promise<void>;
    markAllRead: () => Promise<void>;
    markOneRead: (id: string) => Promise<void>;
    setFromRemote: (rows: Notification[], unread: number) => void;
  };
}

export interface CarouselState {
  activeIndex: Record<string, number>;
  setActiveIndex: (postId: string, index: number) => void;
}

export interface AdminDashboardStats {
  totalUsers: number;
  totalSellers: number;
  verifiedSellers: number;
  pendingVerifications: number;
  postsToday: number;
}
