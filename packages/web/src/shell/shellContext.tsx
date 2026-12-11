import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Principal } from '@second-portal-stage-1/common';

export type ShellVariant =
  | 'public_entry_shell'
  | 'customer_portal'
  | 'internal_operations_portal';

export interface ShellModalRequest {
  id: string;
  title: string;
  content: ReactNode;
}

export interface ShellContextValue {
  shellVariant: ShellVariant;
  setShellVariant: (variant: ShellVariant) => void;
  activePath: string;
  navigate: (path: string) => void;
  principal: Principal | null;
  setPrincipal: (principal: Principal | null) => void;
  activeModal: ShellModalRequest | null;
  openModal: (modal: ShellModalRequest) => void;
  closeModal: () => void;
}

const ShellContext = createContext<ShellContextValue | null>(null);

export interface ShellProviderProps {
  initialShell?: ShellVariant;
  initialPath?: string;
  initialPrincipal?: Principal | null;
  children: ReactNode;
}

export function ShellProvider({
  initialShell = 'public_entry_shell',
  initialPath = '/',
  initialPrincipal = null,
  children,
}: ShellProviderProps) {
  const [shellVariant, setShellVariant] = useState<ShellVariant>(initialShell);
  const [activePath, setActivePath] = useState<string>(initialPath);
  const [principal, setPrincipal] = useState<Principal | null>(initialPrincipal);
  const [activeModal, setActiveModal] = useState<ShellModalRequest | null>(null);

  const value = useMemo<ShellContextValue>(
    () => ({
      shellVariant,
      setShellVariant,
      activePath,
      navigate: setActivePath,
      principal,
      setPrincipal,
      activeModal,
      openModal: setActiveModal,
      closeModal: () => setActiveModal(null),
    }),
    [shellVariant, activePath, principal, activeModal],
  );

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

export function useShell(): ShellContextValue {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error('useShell must be used inside ShellProvider');
  return ctx;
}
