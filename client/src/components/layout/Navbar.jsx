import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, LogOut } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'

const userLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/issues/new', label: 'Report Issue' },
]

const adminLinks = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/issues', label: 'Manage Issues' },
]

export function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const links = isAdmin ? adminLinks : userLinks
  const homeHref = isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/'

  async function handleLogout() {
    await logout()
    setOpen(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-8">
        <Link to={homeHref} className="font-display text-2xl tracking-widest">
          FIX<span className="text-status-open">IT</span>
        </Link>

        {isAuthenticated && (
          <nav className="hidden items-center gap-8 md:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end
                className={({ isActive }) =>
                  cn(
                    'text-xs font-semibold uppercase tracking-widest text-paper/60 transition-colors hover:text-paper',
                    isActive && 'text-paper'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        )}

        <div className="hidden items-center gap-4 md:flex">
          {isAuthenticated ? (
            <>
              <span className="text-xs uppercase tracking-widest text-paper/40">{user?.name}</span>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-xs font-semibold uppercase tracking-widest text-paper/60 hover:text-paper">
                Sign In
              </Link>
              <Button as={Link} to="/issues/new" size="sm">
                Report an Issue
              </Button>
            </>
          )}
        </div>

        <button
          className="md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-ink px-4 py-6 md:hidden animate-slide-up">
          <nav className="flex flex-col gap-5">
            {isAuthenticated &&
              links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end
                  onClick={() => setOpen(false)}
                  className="text-sm font-semibold uppercase tracking-widest text-paper/80"
                >
                  {link.label}
                </NavLink>
              ))}

            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-paper/80"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="text-sm font-semibold uppercase tracking-widest text-paper/80">
                  Sign In
                </Link>
                <Button as={Link} to="/issues/new" onClick={() => setOpen(false)} className="w-full">
                  Report an Issue
                </Button>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
