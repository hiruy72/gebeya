import AsyncStorage from '@react-native-async-storage/async-storage';
import { hasCompletedOnboarding, setOnboardingComplete } from '../onboarding';

describe('onboarding storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('returns false when not completed', async () => {
    expect(await hasCompletedOnboarding()).toBe(false);
  });

  it('returns true after completion', async () => {
    await setOnboardingComplete();
    expect(await hasCompletedOnboarding()).toBe(true);
  });
});
