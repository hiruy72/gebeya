import type { Profile, VerificationRequest } from '../../types';
import * as profileRepo from '../repositories/profileRepository';
import * as verificationRepo from '../repositories/verificationRepository';

export type VerificationSubmitInput = verificationRepo.VerificationSubmitInput;

export async function submitVerificationRequest(input: VerificationSubmitInput): Promise<void> {
  await verificationRepo.insertVerificationRequest(input);
  await profileRepo.setVerificationPending(input.seller_id);
}

export async function getPendingVerifications(): Promise<
  (VerificationRequest & { seller: Profile })[]
> {
  return verificationRepo.findPendingVerifications();
}

export async function approveVerification(requestId: string, adminId: string): Promise<void> {
  await verificationRepo.approveRequest(requestId, adminId);
}

export async function rejectVerification(
  requestId: string,
  adminId: string,
  reason: string
): Promise<void> {
  await verificationRepo.rejectRequest(requestId, adminId, reason);
}

export async function getLatestVerificationRequestForSeller(
  sellerId: string
): Promise<VerificationRequest | null> {
  return verificationRepo.findLatestForSeller(sellerId);
}
