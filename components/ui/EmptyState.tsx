import { Text, View } from 'react-native';
import type { ReactNode } from 'react';
import { Button } from './Button';

export function EmptyState(props: {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
}): React.ReactElement {
  return (
    <View className="items-center justify-center px-6 py-10">
      {props.icon}
      <Text className="text-text text-lg font-semibold mt-3 text-center">{props.title}</Text>
      {props.description ? (
        <Text className="text-textMuted text-sm mt-2 text-center">{props.description}</Text>
      ) : null}
      {props.actionLabel && props.onAction ? (
        <View className="mt-4 w-full">
          <Button title={props.actionLabel} onPress={props.onAction} />
        </View>
      ) : null}
    </View>
  );
}
