import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import type { ExMember, Member, Note } from "./types";

export type ModalState =
  | { kind: "quick" }
  | { kind: "member"; member?: Member }
  | { kind: "exmember"; exMember?: ExMember }
  | { kind: "note"; note?: Note }
  | null;

interface UIValue {
  modal: ModalState;
  openModal: (modal: Exclude<ModalState, null>) => void;
  closeModal: () => void;
  toastText: string | null;
  toast: (text: string) => void;
}

const UIContext = createContext<UIValue | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [modal, setModal] = useState<ModalState>(null);
  const [toastText, setToastText] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const openModal = useCallback((m: Exclude<ModalState, null>) => setModal(m), []);
  const closeModal = useCallback(() => setModal(null), []);

  const toast = useCallback((text: string) => {
    setToastText(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToastText(null), 2400);
  }, []);

  const value = useMemo(
    () => ({ modal, openModal, closeModal, toastText, toast }),
    [modal, openModal, closeModal, toastText, toast],
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI(): UIValue {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside UIProvider");
  return ctx;
}
