import { useMemo, useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { z } from 'zod';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '../../lib/supabase';
import { AuthScreenShell } from '../../components/auth/AuthScreenShell';
import { AuthBrandHeader } from '../../components/auth/AuthBrandHeader';
import { authCardStyle } from '../../components/auth/authCardStyle';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { debounce } from '../../lib/utils';
import { checkUsernameAvailable, createProfile } from '../../lib/services/authService';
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
      verification_status: 'unverified',
      verification_submitted_at: null,
      verification_reviewed_at: null,
      verification_rejection_reason: null,
      expo_push_token: null,
      followers_count: 0,
      following_count: 0,
      posts_count: 0,
      created_at: new Date().toISOString(),
    };
    await createProfile(profile);
    if (mode === 'seller') router.replace('/verification/apply');
    else router.replace('/');
  });

  return (
    <AuthScreenShell>
      <AuthBrandHeader
        icon="person-add-outline"
        title="Join Gebeya"
        subtitle="Buy from trusted locals or open your shop in minutes."
      />

      <View className="w-full flex-row p-1.5 rounded-2xl bg-surface border border-border mb-5">
        {(['buyer', 'seller'] as const).map((m) => (
          <Pressable
            key={m}
            onPress={() => setMode(m)}
            className={`flex-1 py-3 rounded-xl ${mode === m ? 'bg-cyan' : ''}`}
          >
            <Text className={`text-center text-sm font-bold capitalize ${mode === m ? 'text-white' : 'text-textMuted'}`}>
              {m}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={authCardStyle} className="w-full px-6 py-6">
        <Controller
          control={form.control}
          name="email"
          render={({ field }) => (
            <Input
              label="Email"
              value={field.value ?? ''}
              onChangeText={field.onChange}
              keyboardType="email-address"
              autoCapitalize="none"
              error={form.formState.errors.email?.message}
            />
          )}
        />
        <Controller
          control={form.control}
          name="password"
          render={({ field }) => (
            <Input
              label="Password"
              value={field.value ?? ''}
              onChangeText={field.onChange}
              secureTextEntry
              error={form.formState.errors.password?.message}
            />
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
        {usernameOk === false ? <Text className="text-error text-xs mb-2 text-center">Username taken</Text> : null}
        {usernameOk === true ? <Text className="text-success text-xs mb-2 text-center">Available</Text> : null}
        <Controller
          control={form.control}
          name="display_name"
          render={({ field }) => (
            <Input
              label="Display name"
              value={field.value ?? ''}
              onChangeText={field.onChange}
              error={form.formState.errors.display_name?.message}
            />
          )}
        />
        <Controller
          control={form.control}
          name="phone"
          render={({ field }) => (
            <Input
              label="Phone"
              value={field.value ?? ''}
              onChangeText={field.onChange}
              keyboardType="phone-pad"
              error={form.formState.errors.phone?.message}
            />
          )}
        />
        {mode === 'seller' ? (
          <View className="mb-2">
            <Text className="text-textMuted text-sm font-medium text-center mb-2">Category</Text>
            <Controller
              control={form.control}
              name="business_category"
              render={({ field }) => (
                <View className="flex-row flex-wrap gap-2 justify-center">
                  {(['restaurant', 'hotel', 'retail', 'service', 'other'] as const).map((c) => (
                    <Pressable
                      key={c}
                      onPress={() => field.onChange(c)}
                      className={`px-3 py-2 rounded-full border ${
                        field.value === c ? 'border-cyan bg-cyanSubtle' : 'border-border bg-surface'
                      }`}
                    >
                      <Text className={`text-sm capitalize ${field.value === c ? 'text-cyan font-semibold' : 'text-textMuted'}`}>
                        {c}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            />
          </View>
        ) : null}
      </View>

      {error ? <Text className="text-error text-sm mt-4 text-center">{error}</Text> : null}
      <View className="w-full mt-5">
        <Button title="Create account" onPress={() => void onSubmit()} />
      </View>

      <View className="mt-6 flex-row justify-center items-center pb-2">
        <Text className="text-textMuted text-sm">Have an account? </Text>
        <Link href="/(auth)/login" asChild>
          <Pressable hitSlop={8}>
            <Text className="text-cyan text-sm font-bold">Sign in</Text>
          </Pressable>
        </Link>
      </View>
    </AuthScreenShell>
  );
}
