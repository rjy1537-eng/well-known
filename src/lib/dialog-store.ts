// 전역 알림 대화상자 상태. 레거시의 MsgBack/MsgLocation(alert + 이동)을 대신한다.
import { create } from "zustand";

export type DialogTone = "info" | "error";

interface DialogState {
  open: boolean;
  title: string;
  message: string;
  tone: DialogTone;
  showAlert: (message: string, options?: { title?: string; tone?: DialogTone }) => void;
  close: () => void;
}

export const useDialogStore = create<DialogState>()((set) => ({
  open: false,
  title: "",
  message: "",
  tone: "info",
  showAlert: (message, options) =>
    set({ open: true, message, title: options?.title ?? "알림", tone: options?.tone ?? "info" }),
  close: () => set({ open: false }),
}));
