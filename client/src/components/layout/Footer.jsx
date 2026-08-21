import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Link to="/" className="font-display text-xl tracking-widest">
          FIX<span className="text-status-open">IT</span>
        </Link>
        <p className="text-xs uppercase tracking-widest text-paper/40">
          Facilities Management, Simplified — © {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  )
}
