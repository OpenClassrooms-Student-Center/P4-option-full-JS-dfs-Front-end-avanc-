"use client";

import { useEffect, useRef, useId, type ReactNode } from "react";
import { useRouter } from "next/navigation";

type ModalProps = {
  title: string;
  closeHref: string;
  children: ReactNode;
};

export default function Modal({
  title,
  closeHref,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const router = useRouter();

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  function closeModal() {
    router.replace(closeHref, { scroll: false });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        closeModal();
      }}
      className="fixed m-auto max-h-[90vh] w-11/12 max-w-lg
        overflow-y-auto rounded-xl bg-surface p-6
        text-ink shadow-xl backdrop:bg-black/40"
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-xl font-semibold">
          {title}
        </h2>

        <button
          type="button"
          onClick={closeModal}
          aria-label="Fermer la fenêtre"
          className="cursor-pointer rounded p-2 text-xl"
        >
          ×
        </button>
      </div>

      {children}
    </dialog>
  );
}