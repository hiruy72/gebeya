import { useEffect, useState } from 'react';
import { hasCompletedOnboarding } from '../lib/onboarding';

type GateState = 'loading' | 'show' | 'hide';

export function useOnboardingGate(): { ready: boolean; showOnboarding: boolean } {
  const [state, setState] = useState<GateState>('loading');

  useEffect(() => {
    let cancelled = false;
    void hasCompletedOnboarding().then((done) => {
      if (!cancelled) setState(done ? 'hide' : 'show');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return {
    ready: state !== 'loading',
    showOnboarding: state === 'show',
  };
}
