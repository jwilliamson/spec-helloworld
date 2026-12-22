import { useEffect, useId, useRef } from "react";

interface Props {
  name: string;
  upcoming: number;
  onRemove: () => void;
  /** Called whenever the dialog closes: after "Remove", "Keep" or Escape. */
  onClose: () => void;
}

export function removeMessage(name: string, upcoming: number): string {
  return upcoming === 1
    ? `${name} is planned on 1 upcoming day. Remove it? That day will become unplanned. Past weeks are not changed.`
    : `${name} is planned on ${upcoming} upcoming days. Remove it? Those days will become unplanned. Past weeks are not changed.`;
}

/** Confirmation before removing a planned recipe (ui.md "Recipes section", FR-012). */
export function ConfirmDialog({ name, upcoming, onRemove, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const messageId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    keepRef.current?.focus();
  }, []);

  const close = () => dialogRef.current?.close();

  return (
    <dialog ref={dialogRef} className="dialog" aria-describedby={messageId} aria-label={`Remove ${name}?`} onClose={onClose}>
      <p id={messageId}>{removeMessage(name, upcoming)}</p>
      <div className="dialog__actions">
        <button
          type="button"
          onClick={() => {
            onRemove();
            close();
          }}
        >
          Remove
        </button>
        <button type="button" ref={keepRef} onClick={close}>
          Keep
        </button>
      </div>
    </dialog>
  );
}
