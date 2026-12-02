import { Dialog } from "@base-ui/react/dialog";
import type { FormEvent, ReactNode } from "react";

import { cn } from "../../lib/cn.js";
import { M3Button, M3LoadingIndicator } from "../m3e/index.js";

/**
 * A confirmation.
 *
 * It asks before an action that leaves the device or removes something
 * the rider cannot get back. The dialog is the only place that question
 * is asked, so a settings row never grows a form of its own.
 *
 * The surface is the M3 Expressive dialog: a 28px high surface, a spring
 * entry from below, a text action to keep the current state and a filled
 * action to leave it. A destructive choice turns the filled action into the
 * error role instead of inventing a second red button shape.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "default",
  busy = false,
  busyLabel,
  confirmDisabled = false,
  error,
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
  busy?: boolean;
  busyLabel?: string;
  confirmDisabled?: boolean;
  error?: string | null;
  onConfirm: () => void;
  children?: ReactNode;
}) {
  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (busy || confirmDisabled) return;
    onConfirm();
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        onOpenChange(next);
      }}
      disablePointerDismissal={busy}
    >
      <Dialog.Portal>
        <Dialog.Backdrop
          className={cn(
            "fixed inset-0 z-[80] bg-ink/40",
            "transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            "data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
          )}
        />
        <Dialog.Viewport
          className={cn(
            "pointer-events-none fixed inset-0 z-[80] flex items-end justify-center p-4",
            "pb-[max(1rem,env(safe-area-inset-bottom))] lg:items-center",
          )}
        >
          <Dialog.Popup
            className={cn(
              "m3-dialog-pop pointer-events-auto w-full max-w-[400px]",
              "rounded-m3-xl bg-m3-surface-high p-6 shadow-pop text-m3-on-surface",
              "motion-reduce:transition-none",
              "data-[ending-style]:translate-y-3 data-[ending-style]:scale-[0.96] data-[ending-style]:opacity-0",
              "data-[starting-style]:translate-y-3 data-[starting-style]:scale-[0.96] data-[starting-style]:opacity-0",
            )}
          >
            <Dialog.Title className="m3-hs m3-em text-m3-on-surface">{title}</Dialog.Title>
            <form onSubmit={submit} className="mt-3 flex flex-col gap-3">
              <Dialog.Description className="m3-bm text-m3-on-surface-variant">
                {description}
              </Dialog.Description>
              {children}
              {error ? (
                <p
                  role="alert"
                  className="text-[13px] leading-[1.5] font-medium text-m3-error"
                >
                  {error}
                </p>
              ) : null}
              <div className="mt-2 flex flex-col gap-2 lg:flex-row lg:justify-end">
                <Dialog.Close
                  render={<M3Button variant="text" className="w-full lg:w-auto" disabled={busy} />}
                >
                  {cancelLabel}
                </Dialog.Close>
                <M3Button
                  type="submit"
                  variant="filled"
                  className={cn(
                    "w-full lg:w-auto",
                    tone === "danger" && "bg-m3-error text-m3-on-error",
                  )}
                  disabled={busy || confirmDisabled}
                >
                  {busy ? (
                    <M3LoadingIndicator size="sm" label={busyLabel ?? confirmLabel} />
                  ) : null}
                  {confirmLabel}
                </M3Button>
              </div>
            </form>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
