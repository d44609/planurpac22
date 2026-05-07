import { createContext, useContext } from 'react';
import type { Store } from '../hooks/useStore';

export const StoreContext = createContext<Store | null>(null);

export function useStoreCtx(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStoreCtx must be used within StoreContext.Provider');
  return ctx;
}
