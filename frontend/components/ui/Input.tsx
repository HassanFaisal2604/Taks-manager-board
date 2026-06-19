import { InputHTMLAttributes, forwardRef } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input({ className = "", ...props }, ref) {
    return (
      <input
        ref={ref}
        className={`w-full rounded-md border border-hairline bg-surface-1 px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-hairline-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus ${className}`}
        {...props}
      />
    );
  }
);
