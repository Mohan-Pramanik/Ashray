import { useEffect, useRef } from 'react';

export default function ConfirmDialog({ open, title, text, confirmLabel, busy, onConfirm, onCancel }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onCancel}
      onClick={(e) => e.target === ref.current && onCancel()}
      className="m-auto w-[min(92vw,26rem)] rounded-3xl bg-chalk p-0 text-ink shadow-2xl backdrop:bg-ink/60"
    >
      <div className="p-7">
        <h2 className="font-display text-2xl">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
        <div className="mt-7 flex justify-end gap-3">
          <button className="btn btn-outline" onClick={onCancel} disabled={busy}>
            Keep it
          </button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
