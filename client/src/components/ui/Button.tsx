import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';

const base =
  'tap group inline-flex items-center justify-center gap-2 px-6 text-sm font-medium tracking-wide transition-colors duration-300 ease-editorial';

const variants: Record<Variant, string> = {
  primary: 'bg-charcoal text-ivory hover:bg-violet',
  secondary: 'border border-charcoal/80 text-charcoal hover:border-violet hover:text-violet',
  ghost: 'text-charcoal hover:text-violet',
};

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5"
    >
      <path d="M1 7h11M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

interface CommonProps {
  variant?: Variant;
  arrow?: boolean;
  children: ReactNode;
  className?: string;
}

type LinkProps = CommonProps & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className'>;
type NativeProps = CommonProps & { href?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'>;

export function Button(props: LinkProps | NativeProps) {
  const { variant = 'primary', arrow = false, children, className = '', ...rest } = props;
  const cls = `${base} ${variants[variant]} ${className}`;

  if (typeof rest.href === 'string') {
    return (
      <a {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} className={cls}>
        {children}
        {arrow && <ArrowIcon />}
      </a>
    );
  }
  return (
    <button type="button" {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} className={cls}>
      {children}
      {arrow && <ArrowIcon />}
    </button>
  );
}
