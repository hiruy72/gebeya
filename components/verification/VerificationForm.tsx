import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ScrollView, Text, View, Pressable, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { uploadPrivateVerificationDocFromUri } from '../../lib/storage';
import { submitVerificationRequest } from '../../lib/services/verificationService';
import type { OwnerIdType } from '../../types';

const step1Schema = z.object({
  business_name: z.string().min(2),
  business_registration_number: z.string().optional(),
  business_category: z.enum(['restaurant', 'hotel', 'retail', 'service', 'other']),
  address: z.string().min(3),
  city: z.string().min(2),
});

const step2Schema = z.object({
  owner_full_name: z.string().min(2),
  owner_id_type: z.enum(['national_id', 'passport', 'driving_license']),
  owner_id_number: z.string().min(3),
});

const step3Schema = z.object({
  confirm: z.boolean().refine((v) => v, { message: 'You must confirm' }),
});

type Step1 = z.infer<typeof step1Schema>;
type Step2 = z.infer<typeof step2Schema>;
type Step3 = z.infer<typeof step3Schema>;

export function VerificationForm(props: { sellerId: string; onSubmitted: () => void }): React.ReactElement {
  const [step, setStep] = useState(0);
  const [idFront, setIdFront] = useState<string | null>(null);
  const [idBack, setIdBack] = useState<string | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  const [license, setLicense] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const form1 = useForm<Step1>({
    resolver: zodResolver(step1Schema),
    defaultValues: { business_category: 'restaurant' },
  });
  const form2 = useForm<Step2>({
    resolver: zodResolver(step2Schema),
    defaultValues: { owner_id_type: 'national_id' },
  });
  const form3 = useForm<Step3>({ resolver: zodResolver(step3Schema), defaultValues: { confirm: false } });

  const progress = useMemo(() => (step + 1) / 3, [step]);

  const pick = async (setter: (u: string) => void) => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images });
    if (!res.canceled && res.assets[0]?.uri) setter(res.assets[0].uri);
  };

  const submitAll = form3.handleSubmit(async () => {
    setBusy(true);
    try {
      const s1 = form1.getValues();
      const s2 = form2.getValues();
      if (!license || !idFront || !idBack || !selfie) {
        setBusy(false);
        return;
      }
      const base = `${props.sellerId}/${Date.now()}`;
      const [licensePath, frontPath, backPath, selfiePath] = await Promise.all([
        uploadPrivateVerificationDocFromUri(`${base}-license.jpg`, license, 'image/jpeg'),
        uploadPrivateVerificationDocFromUri(`${base}-id-front.jpg`, idFront, 'image/jpeg'),
        uploadPrivateVerificationDocFromUri(`${base}-id-back.jpg`, idBack, 'image/jpeg'),
        uploadPrivateVerificationDocFromUri(`${base}-selfie.jpg`, selfie, 'image/jpeg'),
      ]);
      await submitVerificationRequest({
        seller_id: props.sellerId,
        business_name: s1.business_name,
        business_category: s1.business_category,
        business_registration_number: s1.business_registration_number ?? null,
        owner_full_name: s2.owner_full_name,
        owner_id_type: s2.owner_id_type as OwnerIdType,
        owner_id_number: s2.owner_id_number,
        business_license_url: licensePath,
        owner_id_front_url: frontPath,
        owner_id_back_url: backPath,
        selfie_with_id_url: selfiePath,
        address: s1.address,
        city: s1.city,
      });
      setDone(true);
      props.onSubmitted();
    } finally {
      setBusy(false);
    }
  });

  if (done) {
    return (
      <View className="px-4 py-10">
        <Text className="text-text text-xl font-bold text-center">Application submitted</Text>
        <Text className="text-textMuted text-center mt-3">
          We review within 2–3 business days. You will get a notification when the decision is ready.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 px-4">
      <View className="h-2 rounded-full bg-surface border border-border mt-3 overflow-hidden">
        <View className="h-full bg-cyan" style={{ width: `${Math.round(progress * 100)}%` }} />
      </View>
      <Text className="text-textMuted text-xs mt-2">Step {step + 1} of 3</Text>

      {step === 0 ? (
        <View className="mt-4">
          <Controller
            control={form1.control}
            name="business_name"
            render={({ field }) => (
              <Input label="Business name" value={field.value ?? ''} onChangeText={field.onChange} error={form1.formState.errors.business_name?.message} />
            )}
          />
          <Controller
            control={form1.control}
            name="business_registration_number"
            render={({ field }) => (
              <Input label="Registration number (optional)" value={field.value ?? ''} onChangeText={field.onChange} />
            )}
          />
          <Text className="text-textMuted text-sm mb-2">Business category</Text>
          <Controller
            control={form1.control}
            name="business_category"
            render={({ field }) => (
              <View className="flex-row flex-wrap gap-2 mb-3">
                {(['restaurant', 'hotel', 'retail', 'service', 'other'] as const).map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => field.onChange(c)}
                    className={`px-3 py-2 rounded-full border ${
                      field.value === c ? 'border-cyan bg-cyanSubtle' : 'border-border bg-surface'
                    }`}
                  >
                    <Text className={field.value === c ? 'text-cyan' : 'text-textMuted'}>{c}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          />
          {form1.formState.errors.business_category?.message ? (
            <Text className="text-error text-xs mb-2">{form1.formState.errors.business_category.message}</Text>
          ) : null}
          <Controller
            control={form1.control}
            name="address"
            render={({ field }) => (
              <Input label="Address" value={field.value ?? ''} onChangeText={field.onChange} error={form1.formState.errors.address?.message} multiline />
            )}
          />
          <Controller
            control={form1.control}
            name="city"
            render={({ field }) => (
              <Input label="City" value={field.value ?? ''} onChangeText={field.onChange} error={form1.formState.errors.city?.message} />
            )}
          />
          <Button title="Continue" onPress={form1.handleSubmit(() => setStep(1))} />
        </View>
      ) : null}

      {step === 1 ? (
        <View className="mt-4">
          <Controller
            control={form2.control}
            name="owner_full_name"
            render={({ field }) => (
              <Input label="Owner full name" value={field.value ?? ''} onChangeText={field.onChange} error={form2.formState.errors.owner_full_name?.message} />
            )}
          />
          <Text className="text-textMuted text-sm mb-2">ID type</Text>
          <Controller
            control={form2.control}
            name="owner_id_type"
            render={({ field }) => (
              <View className="flex-row flex-wrap gap-2 mb-3">
                {(['national_id', 'passport', 'driving_license'] as const).map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => field.onChange(c)}
                    className={`px-3 py-2 rounded-full border ${
                      field.value === c ? 'border-cyan bg-cyanSubtle' : 'border-border bg-surface'
                    }`}
                  >
                    <Text className={field.value === c ? 'text-cyan' : 'text-textMuted'}>{c}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          />
          <Controller
            control={form2.control}
            name="owner_id_number"
            render={({ field }) => (
              <Input label="ID number" value={field.value ?? ''} onChangeText={field.onChange} error={form2.formState.errors.owner_id_number?.message} />
            )}
          />
          <Text className="text-text font-semibold mt-3">Upload ID (front)</Text>
          <Pressable onPress={() => void pick((u) => setIdFront(u))} className="mt-2 rounded-xl border border-border bg-surface p-3">
            {idFront ? <Image source={{ uri: idFront }} className="h-40 w-full rounded-lg" /> : <Text className="text-textMuted">Tap to choose image</Text>}
          </Pressable>
          <Text className="text-text font-semibold mt-3">Upload ID (back)</Text>
          <Pressable onPress={() => void pick((u) => setIdBack(u))} className="mt-2 rounded-xl border border-border bg-surface p-3">
            {idBack ? <Image source={{ uri: idBack }} className="h-40 w-full rounded-lg" /> : <Text className="text-textMuted">Tap to choose image</Text>}
          </Pressable>
          <Text className="text-text font-semibold mt-3">Selfie holding ID</Text>
          <Pressable onPress={() => void pick((u) => setSelfie(u))} className="mt-2 rounded-xl border border-border bg-surface p-3">
            {selfie ? <Image source={{ uri: selfie }} className="h-40 w-full rounded-lg" /> : <Text className="text-textMuted">Tap to choose image</Text>}
          </Pressable>
          <View className="flex-row gap-3 mt-4">
            <Button title="Back" variant="outline" onPress={() => setStep(0)} />
            <View className="flex-1">
              <Button title="Continue" onPress={form2.handleSubmit(() => setStep(2))} />
            </View>
          </View>
        </View>
      ) : null}

      {step === 2 ? (
        <View className="mt-4 mb-10">
          <Text className="text-text font-semibold">Business license / trade certificate</Text>
          <Pressable onPress={() => void pick((u) => setLicense(u))} className="mt-2 rounded-xl border border-border bg-surface p-3">
            {license ? <Image source={{ uri: license }} className="h-40 w-full rounded-lg" /> : <Text className="text-textMuted">Tap to choose image</Text>}
          </Pressable>
          <Controller
            control={form3.control}
            name="confirm"
            render={({ field }) => (
              <Pressable
                className="flex-row items-center mt-4"
                onPress={() => field.onChange(!field.value)}
              >
                <View
                  className={`h-5 w-5 rounded border mr-3 items-center justify-center ${
                    field.value ? 'bg-cyan border-cyan' : 'border-border'
                  }`}
                >
                  {field.value ? <Ionicons name="checkmark" size={14} color="#0A0A0A" /> : null}
                </View>
                <Text className="text-text flex-1">I confirm all information is accurate</Text>
              </Pressable>
            )}
          />
          {form3.formState.errors.confirm?.message ? (
            <Text className="text-error text-xs mt-2">You must confirm to submit.</Text>
          ) : null}
          <View className="flex-row gap-3 mt-4">
            <Button title="Back" variant="outline" onPress={() => setStep(1)} />
            <View className="flex-1">
              <Button
                title="Submit"
                loading={busy}
                onPress={() => void submitAll()}
                disabled={!license || !idFront || !idBack || !selfie}
              />
            </View>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}
