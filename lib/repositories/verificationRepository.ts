import type { Profile, VerificationRequest } from '../../types';
import { supabase } from '../supabase';
import { mapProfile, mapVerificationRequest } from './mappers';

export type VerificationSubmitInput = Omit<
  VerificationRequest,
  'id' | 'status' | 'admin_notes' | 'reviewed_by' | 'submitted_at' | 'reviewed_at'
>;

export async function insertVerificationRequest(input: VerificationSubmitInput): Promise<void> {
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
}

export async function findPendingVerifications(): Promise<
  (VerificationRequest & { seller: Profile })[]
> {
  const { data, error } = await supabase
    .from('verification_requests')
    .select(`*, seller:profiles(*)`)
    .eq('status', 'pending')
    .order('submitted_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row) => {
    const rec = row as Record<string, unknown>;
    return {
      ...mapVerificationRequest(rec),
      seller: mapProfile(rec.seller as Record<string, unknown>),
    };
  });
}

export async function approveRequest(requestId: string, adminId: string): Promise<void> {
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

export async function rejectRequest(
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

export async function findLatestForSeller(sellerId: string): Promise<VerificationRequest | null> {
  const { data, error } = await supabase
    .from('verification_requests')
    .select('*')
    .eq('seller_id', sellerId)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return mapVerificationRequest(data as Record<string, unknown>);
}
