import { cn } from '@/utils/cn'

const variants = {
  primary: 'bg-paper text-ink hover:bg-white border border-paper',
  secondary: 'bg-transparent text-paper border border-paper hover:bg-paper hover:text-ink',
  ghost: 'bg-transparent text-paper border border-transparent hover:border-line',
  danger: 'bg-transparent text-status-open border border-status-open hover:bg-status-open hover:text-paper',
}

const sizes = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-sm',
}

export function Button({
  as: Comp = 'button',
  variant = 'primary',
  size = 'md',
  className,
  children,
  disabled,
  ...props
}) {
  return (
    <Comp
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium uppercase tracking-widest transition-colors duration-150',
        'disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </Comp>
  )
}
