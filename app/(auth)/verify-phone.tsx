import { useEffect, useMemo, useState } from 'react';
import { Text, View, TextInput, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { SafeScreen } from '../../components/layout/SafeScreen';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export default function VerifyPhoneScreen(): React.ReactElement {
  const router = useRouter();
  const [phone, setPhone] = useState('+2519');
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [seconds]);

  const otp = useMemo(() => digits.join(''), [digits]);

  const sendOtp = async () => {
    setError(null);
    const { error: e } = await supabase.auth.signInWithOtp({ phone });
    if (e) setError(e.message);
    else setSeconds(60);
  };

  const verify = async () => {
    setError(null);
    const { error: e } = await supabase.auth.verifyOtp({ phone, token: otp, type: 'sms' });
    if (e) setError(e.message);
    else router.replace('/');
  };

  const setDigit = (idx: number, val: string) => {
    const v = val.replace(/\D/g, '').slice(-1);
    setDigits((d) => {
      const next = d.slice();
      next[idx] = v;
      return next;
    });
  };

  return (
    <SafeScreen>
      <View className="px-6 pt-8">
        <Text className="text-text text-2xl font-bold">Verify phone</Text>
        <Text className="text-textMuted mt-2">We will send a 6-digit code to your phone.</Text>

        <Input label="Phone (E.164)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

        <Button title="Send code" onPress={() => void sendOtp()} />

        <View className="flex-row justify-between mt-8">
          {digits.map((d, i) => (
            <TextInput
              key={i}
              value={d}
              onChangeText={(t: string) => setDigit(i, t)}
              keyboardType="number-pad"
              maxLength={1}
              className="w-12 h-14 rounded-xl border border-border bg-surface text-center text-text text-xl"
            />
          ))}
        </View>

        {error ? <Text className="text-error mt-3">{error}</Text> : null}

        <View className="mt-6">
          <Button title="Verify" onPress={() => void verify()} disabled={otp.length !== 6} />
        </View>

        <Pressable className="mt-6 items-center" disabled={seconds > 0} onPress={() => void sendOtp()}>
          <Text className={seconds > 0 ? 'text-textFaint' : 'text-cyan'}>
            {seconds > 0 ? `Resend in ${seconds}s` : 'Resend code'}
          </Text>
        </Pressable>
      </View>
    </SafeScreen>
  );
}
