'use client';

import { useEffect, useState } from 'react';

import { useAuthStore } from '@/store/authStore';

/**
 * True once the persisted auth store has rehydrated from localStorage.
 * Guards that redirect unauthenticated users must wait for this: on the
 * first client render the store still holds its initial signed-out state,
 * so an unguarded effect would bounce a signed-in user out before the
 * stored session is read.
 */
export function useAuthHydrated() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (useAuthStore.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }

    const unsubscribe = useAuthStore.persist.onFinishHydration(() => setHydrated(true));
    return unsubscribe;
  }, []);

  return hydrated;
}
