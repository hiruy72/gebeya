import type { MediaItem } from '../types';
import { supabase } from './supabase';

async function uploadBlob(
  bucket: string,
  path: string,
  uri: string,
  contentType: string
): Promise<void> {
  const response = await fetch(uri);
  const blob = await response.blob();
  const { error } = await supabase.storage.from(bucket).upload(path, blob, {
    contentType,
    upsert: true,
  });
  if (error) throw error;
}

export async function uploadPublicImageFromUri(
  bucket: 'avatars' | 'headers' | 'post-images',
  path: string,
  localUri: string,
  contentType: string
): Promise<string> {
  await uploadBlob(bucket, path, localUri, contentType);
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

/** Returns storage object path (not a public URL). Use `getSignedVerificationUrl` to view. */
export async function uploadPrivateVerificationDocFromUri(
  path: string,
  localUri: string,
  contentType: string
): Promise<string> {
  await uploadBlob('verification-docs', path, localUri, contentType);
  return path;
}

export async function getSignedVerificationUrl(
  objectPath: string,
  expiresSec = 3600
): Promise<string> {
  const { data, error } = await supabase.storage
    .from('verification-docs')
    .createSignedUrl(objectPath, expiresSec);
  if (error || !data?.signedUrl) {
    throw error ?? new Error('Could not create signed URL');
  }
  return data.signedUrl;
}

export function buildPostMediaFromUrls(urls: string[]): MediaItem[] {
  return urls.map((url, index) => ({ url, order: index, width: 800, height: 600 }));
}
