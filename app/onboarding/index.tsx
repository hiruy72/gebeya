import { useCallback, useState } from 'react';
import {
  Text,
  View,
  Pressable,
  Image,
  useWindowDimensions,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { appName, colors } from '../../constants/theme';
import { setOnboardingComplete } from '../../lib/onboarding';
import { Button } from '../../components/ui/Button';
import { ui } from '../../lib/uiStyles';

const SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1578646257031-83a611e10960?auto=format&fit=crop&q=85&w=1200',
    title: `Welcome to ${appName.latin}`,
    subtitle: appName.amharic,
    body: 'Your neighborhood marketplace — discover restaurants, shops, and services run by people you can trust.',
  },
  {
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=85&w=1200',
    title: 'Scroll & discover',
    body: 'Browse a beautiful feed of local offers. Follow sellers, save posts, and never miss a drop from your favorites.',
  },
  {
    image: 'https://images.unsplash.com/photo-1441984904996-e0b495c9935a?auto=format&fit=crop&q=85&w=1200',
    title: 'Verified sellers',
    body: 'Businesses earn a verified badge after review — so you know who stands behind every listing.',
  },
  {
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=85&w=1200',
    title: 'Connect in one tap',
    body: 'Call or message on WhatsApp directly. Sellers grow their audience; buyers shop local with confidence.',
  },
];

export default function OnboardingScreen(): React.ReactElement {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const last = step === SLIDES.length - 1;
  const slide = SLIDES[step];
  const imageHeight = Math.min(height * 0.48, 400);

  const finish = useCallback(
    async (href: '/(auth)/login' | '/(auth)/register') => {
      await setOnboardingComplete();
      router.replace(href);
    },
    [router]
  );

  return (
    <View style={ui.screen}>
      <View style={{ height: imageHeight, width, overflow: 'hidden', backgroundColor: colors.surface }}>
        <Image
          source={{ uri: slide.image }}
          style={{ width, height: imageHeight }}
          resizeMode="cover"
        />
        <View
          style={{
            ...StyleSheet.absoluteFillObject,
            backgroundColor: 'rgba(255,255,255,0.15)',
          }}
          pointerEvents="none"
        />
        <Pressable
          onPress={() => void finish('/(auth)/login')}
          style={{
            position: 'absolute',
            top: insets.top + 8,
            right: 20,
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 20,
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.border,
          }}
          hitSlop={12}
        >
          <Text style={[ui.textMuted, { fontWeight: '600', fontSize: 14 }]}>Skip</Text>
        </Pressable>
      </View>

      <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 20 }}>
        <Text style={[ui.text, { fontSize: 28, fontWeight: '700', textAlign: 'center', lineHeight: 34 }]}>
          {slide.title}
        </Text>
        {slide.subtitle ? (
          <Text style={[ui.textAccent, { fontSize: 20, fontWeight: '600', marginTop: 8, textAlign: 'center' }]}>
            {slide.subtitle}
          </Text>
        ) : null}
        <Text style={[ui.textMuted, { fontSize: 16, lineHeight: 24, marginTop: 16, textAlign: 'center' }]}>
          {slide.body}
        </Text>

        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 24 }}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={{
                height: 8,
                borderRadius: 4,
                width: i === step ? 28 : 8,
                backgroundColor: i === step ? colors.cyan : colors.border,
              }}
            />
          ))}
        </View>
      </View>

      <View style={{ paddingHorizontal: 24, gap: 12, paddingBottom: Math.max(insets.bottom, 20) + 8 }}>
        {!last ? (
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Pressable
              onPress={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              style={{
                flex: 1,
                paddingVertical: 16,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: 'center',
                backgroundColor: colors.card,
                opacity: step === 0 ? 0.35 : 1,
              }}
            >
              <Text style={[ui.text, { fontWeight: '600' }]}>Back</Text>
            </Pressable>
            <View style={{ flex: 1.4 }}>
              <Button title="Next" onPress={() => setStep((s) => s + 1)} />
            </View>
          </View>
        ) : (
          <>
            <Button title="Get started" onPress={() => void finish('/(auth)/register')} />
            <Pressable onPress={() => void finish('/(auth)/login')} style={{ paddingVertical: 12, alignItems: 'center' }}>
              <Text style={[ui.textMuted, { fontWeight: '600', fontSize: 16 }]}>I already have an account</Text>
            </Pressable>
            <Pressable onPress={() => setStep((s) => s - 1)} style={{ paddingVertical: 8, alignItems: 'center' }}>
              <Text style={[ui.textAccent, { fontSize: 14, fontWeight: '500' }]}>Back</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}
