import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus";

const variants: Record<Variant, string> = {
  primary: `bg-primary text-white hover:bg-primary-hover ${focusRing}`,
  secondary: `bg-surface-1 text-ink border border-hairline hover:bg-surface-2 ${focusRing}`,
  ghost: `bg-transparent text-ink-subtle hover:text-ink hover:bg-surface-1 ${focusRing}`,
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { variant = "primary", className = "", children, ...props },
    ref
  ) {
    return (
      <button
        ref={ref}
        className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${variants[variant]} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);
