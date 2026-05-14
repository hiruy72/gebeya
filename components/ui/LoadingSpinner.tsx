import { ActivityIndicator, View } from 'react-native';

export function LoadingSpinner(props: { className?: string }): React.ReactElement {
  return (
    <View className={`items-center justify-center p-6 ${props.className ?? ''}`}>
      <ActivityIndicator color="#00FFFF" />
    </View>
  );
}
