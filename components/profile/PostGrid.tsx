import { Dimensions, Image, Pressable, View } from 'react-native';
import { Link } from 'expo-router';
import type { Post } from '../../types';

const gap = 2;
const cols = 3;
const width = Dimensions.get('window').width;
const tile = Math.floor((width - 16 * 2 - gap * (cols - 1)) / cols);

export function PostGrid(props: { posts: Post[] }): React.ReactElement {
  return (
    <View className="flex-row flex-wrap px-4" style={{ gap }}>
      {props.posts.map((p) => {
        const thumb = p.media[0]?.url;
        return (
          <Link key={p.id} href={`/post/${p.id}`} asChild>
            <Pressable style={{ width: tile, height: tile }}>
              {thumb ? (
                <Image source={{ uri: thumb }} style={{ width: tile, height: tile }} className="rounded-md" />
              ) : (
                <View className="bg-surface rounded-md flex-1" />
              )}
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}
