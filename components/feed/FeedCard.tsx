import { Pressable, Text, View } from 'react-native';
import { Link } from 'expo-router';
import type { FeedPost } from '../../types';
import { ImageCarousel } from './ImageCarousel';
import { SellerTag } from './SellerTag';

export function FeedCard(props: { post: FeedPost }): React.ReactElement {
  const urls = props.post.media.map((m) => m.url);
  return (
    <View className="mb-4 rounded-2xl border border-border bg-card overflow-hidden">
      <ImageCarousel postId={props.post.id} urls={urls} />
      <View className="p-3">
        <SellerTag
          sellerId={props.post.seller.id}
          name={props.post.seller.display_name}
          verificationStatus={props.post.seller.verification_status}
        />
        <Link href={`/post/${props.post.id}`} asChild>
          <Pressable accessibilityRole="button" accessibilityLabel={`Open post: ${props.post.title}`}>
            <Text className="text-text text-base font-semibold mt-2">{props.post.title}</Text>
            {props.post.price != null ? (
              <Text className="text-cyan mt-1">
                {props.post.price.toFixed(2)} {props.post.currency}
              </Text>
            ) : null}
            {props.post.description ? (
              <Text className="text-textMuted text-sm mt-2" numberOfLines={2}>
                {props.post.description}
              </Text>
            ) : null}
          </Pressable>
        </Link>
      </View>
    </View>
  );
}
