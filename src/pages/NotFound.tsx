import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-center">
      <div>
        <p className="text-sm font-semibold text-brand-700">404</p>
        <h1 className="mt-1 text-2xl font-semibold text-ink-900">Page not found</h1>
        <p className="mt-2 text-sm text-ink-500">The page you're looking for doesn't exist.</p>
        <Link to="/overview" className="mt-5 inline-block text-sm font-medium text-brand-700 hover:underline">
          Back to Overview
        </Link>
      </div>
    </div>
  )
}
