import type { Profile } from '../../types';
import * as profileRepo from '../repositories/profileRepository';

export async function checkUsernameAvailable(username: string): Promise<boolean> {
  const trimmed = username.trim().toLowerCase();
  if (trimmed.length < 3) return false;
  return profileRepo.isUsernameAvailable(trimmed);
}

export async function createProfile(profile: Profile): Promise<void> {
  await profileRepo.insertProfile(profile);
}

export async function updateProfile(
  userId: string,
  patch: Parameters<typeof profileRepo.updateProfile>[1]
): Promise<void> {
  await profileRepo.updateProfile(userId, patch);
}
