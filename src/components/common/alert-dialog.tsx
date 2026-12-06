"use client";

import { Button } from "@/components/common/button";
import { useDialogStore } from "@/lib/dialog-store";

/** 전역 알림 대화상자. root layout 에 하나만 둔다. 호출은 useDialogStore().showAlert(). */
export function AlertDialog() {
  const { open, title, message, tone, close } = useDialogStore();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" role="presentation">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="wk-alert-title"
        className="w-full max-w-sm rounded-md bg-surface p-5 shadow-lg"
      >
        <h2 id="wk-alert-title" className={`text-base font-semibold ${tone === "error" ? "text-danger" : "text-foreground"}`}>
          {title}
        </h2>
        <p className="mt-2 text-sm whitespace-pre-line text-foreground">{message}</p>
        <div className="mt-5 flex justify-end">
          <Button onClick={close} autoFocus>
            확인
          </Button>
        </div>
      </div>
    </div>
  );
}
