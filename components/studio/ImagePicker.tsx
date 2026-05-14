import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View, Image } from 'react-native';

export function StudioImagePicker(props: {
  uris: string[];
  onChange: (next: string[]) => void;
  max?: number;
}): React.ReactElement {
  const max = props.max ?? 8;
  const move = (index: number, dir: -1 | 1) => {
    const j = index + dir;
    if (j < 0 || j >= props.uris.length) return;
    const next = props.uris.slice();
    const tmp = next[index];
    next[index] = next[j] as string;
    next[j] = tmp as string;
    props.onChange(next);
  };

  const add = async () => {
    if (props.uris.length >= max) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: max - props.uris.length,
    });
    if (res.canceled) return;
    const next = [...props.uris, ...res.assets.map((a) => a.uri)].slice(0, max);
    props.onChange(next);
  };

  return (
    <View>
      <Pressable onPress={() => void add()} className="flex-row items-center justify-center py-3 rounded-xl border border-dashed border-cyan bg-cyanSubtle">
        <Ionicons name="images-outline" color="#00FFFF" size={18} />
        <Text className="text-cyan ml-2 font-semibold">Add photos</Text>
      </Pressable>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-2">
        {props.uris.map((uri, idx) => (
          <View key={`${uri}-${idx}`} className="mr-2 w-24">
            <Image source={{ uri }} className="h-24 w-24 rounded-xl border border-border" />
            <View className="flex-row justify-between mt-1">
              <Pressable onPress={() => move(idx, -1)} className="p-1 bg-surface border border-border rounded">
                <Ionicons name="chevron-back" size={16} color="#FFFFFF" />
              </Pressable>
              <Pressable onPress={() => move(idx, 1)} className="p-1 bg-surface border border-border rounded">
                <Ionicons name="chevron-forward" size={16} color="#FFFFFF" />
              </Pressable>
            </View>
            <Pressable
              onPress={() => props.onChange(props.uris.filter((_, i) => i !== idx))}
              className="mt-1 py-1 rounded-lg bg-errorSubtle border border-error items-center"
            >
              <Text className="text-error text-xs">Remove</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
      <Text className="text-textMuted text-xs mt-2">{props.uris.length}/{max} images</Text>
    </View>
  );
}
