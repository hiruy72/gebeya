import { Dimensions, View } from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import { Image } from 'react-native';
import { useCarouselStore } from '../../stores/carouselStore';

const width = Dimensions.get('window').width;

export function ImageCarousel(props: { postId: string; urls: string[]; height?: number }): React.ReactElement {
  const height = props.height ?? 360;
  const setActiveIndex = useCarouselStore((s) => s.setActiveIndex);
  if (props.urls.length === 0) {
    return <View className="bg-surface" style={{ height }} />;
  }
  return (
    <Carousel
      width={width}
      height={height}
      data={props.urls}
      pagingEnabled
      onSnapToItem={(idx) => setActiveIndex(props.postId, idx)}
      renderItem={({ item }) => (
        <Image source={{ uri: item }} style={{ width, height }} resizeMode="cover" />
      )}
    />
  );
}
