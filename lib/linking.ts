import * as Linking from 'expo-linking';
import { Share } from 'react-native';

const SCHEME = 'gebeya';

export function postDeepLink(postId: string): string {
  return Linking.createURL(`post/${postId}`, { scheme: SCHEME });
}

export function sellerDeepLink(sellerId: string): string {
  return Linking.createURL(`seller/${sellerId}`, { scheme: SCHEME });
}

export async function sharePost(postId: string, title: string): Promise<void> {
  const url = postDeepLink(postId);
  await Share.share({
    message: `Check out "${title}" on Gebeya\n${url}`,
    url,
    title: `${title} — Gebeya`,
  });
}
