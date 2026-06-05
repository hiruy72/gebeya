import { useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import { ui } from '../../lib/uiStyles';
import { Link, useRouter } from 'expo-router';
import { z } from 'zod';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '../../lib/supabase';
import { AuthScreenShell } from '../../components/auth/AuthScreenShell';
import { AuthBrandHeader } from '../../components/auth/AuthBrandHeader';
import { authCardStyle } from '../../components/auth/authCardStyle';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type Form = z.infer<typeof schema>;

export default function LoginScreen(): React.ReactElement {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<Form>({ resolver: zodResolver(schema) });

  const onEmailLogin = form.handleSubmit(async (values) => {
    setError(null);
    const { error: e } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });
    if (e) setError(e.message);
    else router.replace('/');
  });

  return (
    <AuthScreenShell center>
      <AuthBrandHeader title="Welcome back" subtitle="Sign in to discover local sellers and deals near you." />

      <View style={authCardStyle} className="w-full px-6 py-7">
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
        {error ? (
          <Text style={[ui.textError, { fontSize: 14, marginBottom: 12, textAlign: 'center' }]} accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}
        <Button title="Sign in" onPress={() => void onEmailLogin()} />
      </View>

      <Pressable style={{ marginTop: 28, paddingVertical: 8 }} onPress={() => router.push('/(auth)/verify-phone')}>
        <Text style={[ui.textAccent, { textAlign: 'center', fontWeight: '600', fontSize: 15 }]}>Use phone instead</Text>
      </Pressable>

      <View style={{ marginTop: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={[ui.textMuted, { fontSize: 14 }]}>New here? </Text>
        <Link href="/(auth)/register" asChild>
          <Pressable hitSlop={8}>
            <Text style={[ui.textAccent, { fontSize: 14, fontWeight: '700' }]}>Create account</Text>
          </Pressable>
        </Link>
      </View>
    </AuthScreenShell>
  );
}
