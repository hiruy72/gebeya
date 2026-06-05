import { useEffect, useMemo, useState } from 'react';
import { Text, View, TextInput, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { AuthScreenShell } from '../../components/auth/AuthScreenShell';
import { AuthBrandHeader } from '../../components/auth/AuthBrandHeader';
import { authCardStyle } from '../../components/auth/authCardStyle';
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
    <AuthScreenShell center>
      <AuthBrandHeader
        icon="phone-portrait-outline"
        title="Verify phone"
        subtitle="We will text you a 6-digit code to sign in securely."
      />

      <View style={authCardStyle} className="w-full px-6 py-7">
        <Input label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Button title="Send code" onPress={() => void sendOtp()} />

        <Text className="text-textMuted text-xs font-semibold uppercase tracking-wider text-center mt-6 mb-3">
          Enter code
        </Text>
        <View className="flex-row justify-between gap-2">
          {digits.map((d, i) => (
            <TextInput
              key={i}
              value={d}
              onChangeText={(t: string) => setDigit(i, t)}
              keyboardType="number-pad"
              maxLength={1}
              className="flex-1 min-w-0 h-14 rounded-2xl border border-border bg-surface text-center text-text text-xl font-bold"
            />
          ))}
        </View>

        {error ? (
          <Text className="text-error text-sm mt-3 text-center" accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}

        <View className="mt-6">
          <Button title="Continue" onPress={() => void verify()} disabled={otp.length !== 6} />
        </View>
      </View>

      <Pressable className="mt-6 py-2" disabled={seconds > 0} onPress={() => void sendOtp()}>
        <Text className={`text-center text-sm ${seconds > 0 ? 'text-textFaint' : 'text-cyan font-semibold'}`}>
          {seconds > 0 ? `Resend in ${seconds}s` : 'Resend code'}
        </Text>
      </Pressable>
    </AuthScreenShell>
  );
}
