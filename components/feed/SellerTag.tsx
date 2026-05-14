import { Pressable, Text, View } from 'react-native';
import { Link } from 'expo-router';
import type { VerificationStatus } from '../../types';
import { VerifiedBadge } from '../profile/VerifiedBadge';
import { Avatar } from '../ui/Avatar';

export function SellerTag(props: {
  sellerId: string;
  name: string;
  verificationStatus: VerificationStatus;
}): React.ReactElement {
  return (
    <Link href={`/seller/${props.sellerId}`} asChild>
      <Pressable className="flex-row items-center">
        <Avatar name={props.name} size={28} />
        <Text className="text-text font-semibold ml-2">{props.name}</Text>
        <View className="ml-1">
          <VerifiedBadge status={props.verificationStatus} size="sm" />
        </View>
      </Pressable>
    </Link>
  );
}
