import { renderHook, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useOnboardingGate } from '../useOnboardingGate';
import { setOnboardingComplete } from '../../lib/onboarding';

describe('useOnboardingGate', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('shows onboarding when not complete', async () => {
    const { result } = renderHook(() => useOnboardingGate());
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.showOnboarding).toBe(true);
  });

  it('hides onboarding when complete', async () => {
    await setOnboardingComplete();
    const { result } = renderHook(() => useOnboardingGate());
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.showOnboarding).toBe(false);
  });
});
