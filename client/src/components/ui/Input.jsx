import { cn } from '@/utils/cn'

export function Field({ label, htmlFor, error, hint, children, required }) {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label htmlFor={htmlFor} className="text-xs font-semibold uppercase tracking-widest text-paper/80">
          {label} {required && <span className="text-status-open">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-paper/50">{hint}</p>}
      {error && <p className="text-xs text-status-open" role="alert">{error}</p>}
    </div>
  )
}

export function Input({ className, error, ...props }) {
  return (
    <input
      className={cn(
        'w-full bg-ink-2 border px-4 py-3 text-sm text-paper placeholder:text-paper/30',
        'focus:bg-ink-3 transition-colors',
        error ? 'border-status-open' : 'border-line',
        className
      )}
      {...props}
    />
  )
}

export function Textarea({ className, error, ...props }) {
  return (
    <textarea
      className={cn(
        'w-full bg-ink-2 border px-4 py-3 text-sm text-paper placeholder:text-paper/30 resize-y',
        'focus:bg-ink-3 transition-colors',
        error ? 'border-status-open' : 'border-line',
        className
      )}
      {...props}
    />
  )
}

export function Select({ className, error, children, ...props }) {
  return (
    <select
      className={cn(
        'w-full bg-ink-2 border px-4 py-3 text-sm text-paper',
        'focus:bg-ink-3 transition-colors appearance-none',
        error ? 'border-status-open' : 'border-line',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
}
