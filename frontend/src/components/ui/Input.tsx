import type { ComponentPropsWithoutRef } from "react";

type InputProps = ComponentPropsWithoutRef<"input"> & {
  label: string;
  id: string;
};

/**
 * Champ de formulaire associé à son label accessible.
 */
export default function Input({
  label,
  id,
  ...props
}: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm">
        {label}
      </label>

      <input
        {...props}
        id={id}
        className="h-13.25 w-full rounded-sm border
          border-field-border bg-surface px-3
          focus-visible:outline-2
          focus-visible:outline-abricot-link"
      />
    </div>
  );
}