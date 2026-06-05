import { supabase } from '../supabase';

export async function getSavedPostIds(userId: string): Promise<Set<string>> {
  const { data, error } = await supabase.from('saves').select('post_id').eq('user_id', userId);
  if (error) throw error;
  return new Set((data ?? []).map((r) => String((r as { post_id: string }).post_id)));
}

export async function toggleSave(userId: string, postId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('saves')
    .select('id')
    .eq('user_id', userId)
    .eq('post_id', postId)
    .maybeSingle();
  if (error) throw error;
  if (data) {
    const { error: delErr } = await supabase
      .from('saves')
      .delete()
      .eq('user_id', userId)
      .eq('post_id', postId);
    if (delErr) throw delErr;
    return false;
  }
  const { error: insErr } = await supabase
    .from('saves')
    .insert({ user_id: userId, post_id: postId });
  if (insErr) throw insErr;
  return true;
}
