import type { ComponentPropsWithoutRef } from "react";

/**
 * Bouton principal réutilisable de l'application.
 */
export default function Button({
  children,
  type = "button",
  ...props
}: ComponentPropsWithoutRef<"button">) {
  return (
    <button
      {...props}
      type={type}
      className="min-h-12.5 w-full cursor-pointer rounded-[10px]
        bg-ink px-6 py-3 text-white transition-colors
        hover:bg-neutral-700
        focus-visible:outline-2 focus-visible:outline-offset-4
        focus-visible:outline-abricot-link
        disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}