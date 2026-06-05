import { useMemo, useState } from 'react';
import { Image, Modal, Pressable, Text, View, type GestureResponderEvent } from 'react-native';
import type { Profile, VerificationRequest } from '../../types';
import { approveVerification, rejectVerification } from '../../lib/services/verificationService';
import { getSignedVerificationUrl } from '../../lib/storage';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { formatRelativeTime } from '../../lib/utils';
import { Avatar } from '../ui/Avatar';

export function AdminVerificationCard(props: {
  row: VerificationRequest & { seller: Profile };
  adminId: string;
  onChanged: () => void;
}): React.ReactElement {
  const [open, setOpen] = useState(false);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const docs = useMemo(
    () =>
      [
        ['Business license', props.row.business_license_url],
        ['ID front', props.row.owner_id_front_url],
        ['ID back', props.row.owner_id_back_url],
        ['Selfie with ID', props.row.selfie_with_id_url],
      ] as const,
    [props.row]
  );

  const resolveUrl = async (key: string, pathOrUrl: string | null) => {
    if (!pathOrUrl) return;
    if (pathOrUrl.startsWith('http')) {
      setUrls((s) => ({ ...s, [key]: pathOrUrl }));
      return;
    }
    const signed = await getSignedVerificationUrl(pathOrUrl);
    setUrls((s) => ({ ...s, [key]: signed }));
  };

  const expand = async () => {
    setOpen((v) => !v);
    if (!open) {
      for (const [label, val] of docs) {
        if (val) void resolveUrl(label, val);
      }
    }
  };

  return (
    <View className="mx-4 mb-4 rounded-2xl border border-border bg-card overflow-hidden">
      <Pressable onPress={() => void expand()} className="p-4 flex-row items-center">
        <Avatar uri={props.row.seller.avatar_url} name={props.row.seller.display_name} size={48} />
        <View className="ml-3 flex-1">
          <Text className="text-text font-semibold">{props.row.business_name}</Text>
          <Text className="text-textMuted text-xs mt-1">{props.row.seller.display_name}</Text>
          <Text className="text-textFaint text-xs mt-1">Submitted {formatRelativeTime(props.row.submitted_at)}</Text>
        </View>
        <Text className="text-cyan">{open ? 'Hide' : 'Review'}</Text>
      </Pressable>
      {open ? (
        <View className="px-4 pb-4 border-t border-border">
          <Text className="text-textMuted text-sm mt-3">Registration: {props.row.business_registration_number ?? '—'}</Text>
          <Text className="text-textMuted text-sm mt-1">Owner: {props.row.owner_full_name}</Text>
          <Text className="text-textMuted text-sm mt-1">
            ID: {props.row.owner_id_type ?? '—'} · {props.row.owner_id_number}
          </Text>
          <Text className="text-textMuted text-sm mt-1">
            Address: {props.row.address}, {props.row.city}
          </Text>
          <View className="mt-3 gap-3">
            {docs.map(([label, val]) =>
              val ? (
                <Pressable key={label} onPress={() => void resolveUrl(label, val)} className="rounded-xl border border-border bg-surface p-2">
                  <Text className="text-text font-semibold mb-2">{label}</Text>
                  {urls[label] ? (
                    <Image source={{ uri: urls[label] }} style={{ height: 180, width: '100%', borderRadius: 12 }} />
                  ) : (
                    <Text className="text-textMuted text-sm">Tap to load preview</Text>
                  )}
                </Pressable>
              ) : null
            )}
          </View>
          <View className="flex-row gap-3 mt-4">
            <View className="flex-1">
              <Button
                title="Approve"
                onPress={async () => {
                  setBusy(true);
                  try {
                    await approveVerification(props.row.id, props.adminId);
                    props.onChanged();
                  } finally {
                    setBusy(false);
                  }
                }}
                loading={busy}
              />
            </View>
            <View className="flex-1">
              <Button title="Reject" variant="danger" onPress={() => setRejectOpen(true)} />
            </View>
          </View>
        </View>
      ) : null}

      <Modal visible={rejectOpen} transparent animationType="slide" onRequestClose={() => setRejectOpen(false)}>
        <Pressable className="flex-1 bg-overlay justify-end" onPress={() => setRejectOpen(false)}>
          <Pressable
            className="bg-card border border-border rounded-t-3xl p-4"
            onPress={(e: GestureResponderEvent) => e.stopPropagation()}
          >
            <Text className="text-text font-semibold mb-2">Rejection reason</Text>
            <Input label="Notes to seller" value={reason} onChangeText={setReason} multiline />
            <View className="mt-3">
              <Button
                title="Submit rejection"
                variant="danger"
                loading={busy}
                onPress={async () => {
                  setBusy(true);
                  try {
                    await rejectVerification(props.row.id, props.adminId, reason);
                    setRejectOpen(false);
                    props.onChanged();
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
