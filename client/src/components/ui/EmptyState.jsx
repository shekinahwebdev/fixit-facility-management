export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-line py-20 px-6 text-center">
      {Icon && <Icon className="mb-4 h-8 w-8 text-paper/30" strokeWidth={1.5} />}
      <h3 className="font-display text-2xl">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm text-paper/50">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
