import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function NotFound() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-2xl text-paper/40">404</p>
      <h1 className="mt-2 font-display text-6xl sm:text-7xl">Page Not Found</h1>
      <p className="mt-4 max-w-sm text-sm text-paper/50">
        The page you’re looking for doesn’t exist or may have moved.
      </p>
      <Button as={Link} to="/" className="mt-8">
        Back to Home
      </Button>
    </div>
  )
}
