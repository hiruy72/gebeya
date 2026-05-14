import { useMemo, useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { z } from 'zod';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '../../lib/supabase';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { debounce } from '../../lib/utils';
import { checkUsernameAvailable, createProfileRow } from '../../lib/queries';
import type { BusinessCategory, Profile } from '../../types';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  username: z.string().min(3).regex(/^[a-z0-9_]+$/i, 'Letters, numbers, underscore'),
  display_name: z.string().min(2),
  phone: z.string().min(8),
  business_category: z.enum(['restaurant', 'hotel', 'retail', 'service', 'other']).optional(),
});

type Form = z.infer<typeof schema>;

export default function RegisterScreen(): React.ReactElement {
  const router = useRouter();
  const [mode, setMode] = useState<'buyer' | 'seller'>('buyer');
  const [error, setError] = useState<string | null>(null);
  const [usernameOk, setUsernameOk] = useState<boolean | null>(null);
  const form = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { business_category: 'restaurant' },
  });

  const checkName = useMemo(
    () =>
      debounce(async (u: string) => {
        if (u.length < 3) {
          setUsernameOk(null);
          return;
        }
        const ok = await checkUsernameAvailable(u);
        setUsernameOk(ok);
      }, 400),
    []
  );

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null);
    if (usernameOk === false) {
      setError('Username is already taken');
      return;
    }
    const { data, error: signErr } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
    });
    if (signErr || !data.user) {
      setError(signErr?.message ?? 'Could not create account');
      return;
    }
    const userId = data.user.id;
    const profile: Profile = {
      id: userId,
      username: values.username,
      display_name: values.display_name,
      bio: null,
      business_category: mode === 'seller' ? (values.business_category as BusinessCategory) : 'other',
      phone: values.phone,
      whatsapp: values.phone.replace(/\D/g, ''),
      email: values.email,
      location_data: null,
      avatar_url: null,
      header_url: null,
      is_seller: mode === 'seller',
      is_admin: false,
      verification_status: mode === 'seller' ? 'unverified' : 'unverified',
      verification_submitted_at: null,
      verification_reviewed_at: null,
      verification_rejection_reason: null,
      expo_push_token: null,
      followers_count: 0,
      following_count: 0,
      posts_count: 0,
      created_at: new Date().toISOString(),
    };
    await createProfileRow(profile);
    if (mode === 'seller') router.replace('/verification/apply');
    else router.replace('/');
  });

  return (
    <SafeScreen>
      <View className="px-6 pt-8 pb-10">
        <Text className="text-text text-2xl font-bold">Create your account</Text>
        <View className="flex-row mt-4 gap-2">
          <Pressable
            onPress={() => setMode('buyer')}
            className={`flex-1 py-3 rounded-xl border ${mode === 'buyer' ? 'border-cyan bg-cyanSubtle' : 'border-border bg-surface'}`}
          >
            <Text className={`text-center font-semibold ${mode === 'buyer' ? 'text-cyan' : 'text-textMuted'}`}>
              I am a Buyer
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('seller')}
            className={`flex-1 py-3 rounded-xl border ${mode === 'seller' ? 'border-cyan bg-cyanSubtle' : 'border-border bg-surface'}`}
          >
            <Text className={`text-center font-semibold ${mode === 'seller' ? 'text-cyan' : 'text-textMuted'}`}>
              I am a Seller
            </Text>
          </Pressable>
        </View>

        <Controller
          control={form.control}
          name="email"
          render={({ field }) => (
            <Input label="Email" value={field.value ?? ''} onChangeText={field.onChange} keyboardType="email-address" autoCapitalize="none" error={form.formState.errors.email?.message} />
          )}
        />
        <Controller
          control={form.control}
          name="password"
          render={({ field }) => (
            <Input label="Password" value={field.value ?? ''} onChangeText={field.onChange} secureTextEntry error={form.formState.errors.password?.message} />
          )}
        />
        <Controller
          control={form.control}
          name="username"
          render={({ field }) => (
            <Input
              label="Username"
              value={field.value ?? ''}
              onChangeText={(t) => {
                field.onChange(t);
                void checkName(t);
              }}
              autoCapitalize="none"
              error={form.formState.errors.username?.message}
            />
          )}
        />
        {usernameOk === false ? <Text className="text-error text-xs mb-2">Username taken</Text> : null}
        {usernameOk === true ? <Text className="text-success text-xs mb-2">Username available</Text> : null}

        <Controller
          control={form.control}
          name="display_name"
          render={({ field }) => (
            <Input label="Display name" value={field.value ?? ''} onChangeText={field.onChange} error={form.formState.errors.display_name?.message} />
          )}
        />
        <Controller
          control={form.control}
          name="phone"
          render={({ field }) => (
            <Input label="Phone" value={field.value ?? ''} onChangeText={field.onChange} keyboardType="phone-pad" error={form.formState.errors.phone?.message} />
          )}
        />

        {mode === 'seller' ? (
          <View className="mb-3">
            <Text className="text-textMuted text-sm mb-2">Business category</Text>
            <Controller
              control={form.control}
              name="business_category"
              render={({ field }) => (
                <View className="flex-row flex-wrap gap-2">
                  {(['restaurant', 'hotel', 'retail', 'service', 'other'] as const).map((c) => (
                    <Pressable
                      key={c}
                      onPress={() => field.onChange(c)}
                      className={`px-3 py-2 rounded-full border ${field.value === c ? 'border-cyan bg-cyanSubtle' : 'border-border bg-surface'}`}
                    >
                      <Text className={field.value === c ? 'text-cyan' : 'text-textMuted'}>{c}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            />
          </View>
        ) : null}

        {error ? <Text className="text-error mb-3">{error}</Text> : null}
        <Button title="Create account" onPress={() => void onSubmit()} />
      </View>
    </SafeScreen>
  );
}
