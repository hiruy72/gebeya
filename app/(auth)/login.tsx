import { useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { z } from 'zod';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '../../lib/supabase';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { appName } from '../../constants/theme';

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
    <SafeScreen>
      <View className="px-6 pt-10">
        <Text className="text-text text-4xl font-black">{appName.latin}</Text>
        <Text className="text-cyan text-3xl font-bold mt-1">{appName.amharic}</Text>
        <Text className="text-textMuted mt-2">{appName.tagline}</Text>

        <View className="mt-10">
          <Controller
            control={form.control}
            name="email"
            render={({ field }) => (
              <Input
                label="Email"
                value={field.value}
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
                value={field.value}
                onChangeText={field.onChange}
                secureTextEntry
                error={form.formState.errors.password?.message}
              />
            )}
          />
          {error ? <Text className="text-error mb-3">{error}</Text> : null}
          <Button title="Sign in" onPress={() => void onEmailLogin()} />
        </View>

        <Pressable className="mt-6" onPress={() => router.push('/(auth)/verify-phone')}>
          <Text className="text-cyan text-center font-semibold">Continue with Phone</Text>
        </Pressable>

        <View className="mt-8 flex-row justify-center">
          <Text className="text-textMuted">Don&apos;t have an account? </Text>
          <Link href="/(auth)/register" asChild>
            <Pressable>
              <Text className="text-cyan font-semibold">Register</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </SafeScreen>
  );
}
