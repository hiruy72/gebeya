import { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeScreen } from '../../../components/layout/SafeScreen';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { usePost } from '../../../hooks/usePost';
import { useAuth } from '../../../hooks/useAuth';
import { deletePost, updatePost } from '../../../lib/services/postService';

export default function EditPostScreen(): React.ReactElement {
  const { id } = useLocalSearchParams<{ id: string }>();
  const postId = Array.isArray(id) ? id[0] : id;
  const { userId } = useAuth();
  const router = useRouter();
  const { post, loading } = usePost(postId, userId);

  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!post) return;
    setTitle(post.title);
    setPrice(post.price != null ? String(post.price) : '');
    setDescription(post.description ?? '');
  }, [post]);

  const isOwner = userId && post?.seller_id === userId;

  const onSave = async () => {
    if (!postId || !post) return;
    setBusy(true);
    try {
      await updatePost(postId, {
        title: title.trim(),
        price: price ? Number(price) : null,
        description: description.trim() || null,
      });
      router.replace(`/post/${postId}`);
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Could not update post');
    } finally {
      setBusy(false);
    }
  };

  const onDelete = () => {
    if (!postId) return;
    Alert.alert('Remove listing', 'This will hide the post from the marketplace.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            setBusy(true);
            try {
              await deletePost(postId);
              router.replace('/(tabs)/studio');
            } catch (e) {
              Alert.alert('Error', e instanceof Error ? e.message : 'Could not remove post');
            } finally {
              setBusy(false);
            }
          })();
        },
      },
    ]);
  };

  if (!postId || loading || !post) {
    return (
      <SafeScreen>
        <Text style={{ padding: 16, color: '#666' }}>Loading…</Text>
      </SafeScreen>
    );
  }

  if (!isOwner) {
    return (
      <SafeScreen>
        <Text style={{ padding: 16, color: '#666' }}>You can only edit your own listings.</Text>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Text style={{ fontSize: 22, fontWeight: '700', marginBottom: 8 }}>Edit listing</Text>
        <Input label="Title" value={title} onChangeText={setTitle} />
        <Input label="Price (ETB)" value={price} onChangeText={setPrice} keyboardType="numeric" />
        <Input label="Description" value={description} onChangeText={setDescription} multiline />
        <Button title="Save changes" onPress={() => void onSave()} loading={busy} />
        <Button title="Remove listing" onPress={onDelete} variant="danger" disabled={busy} />
      </ScrollView>
    </SafeScreen>
  );
}
