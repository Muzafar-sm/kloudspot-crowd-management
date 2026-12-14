import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { AppLayout } from '@/components/layout/AppLayout'
import Login from '@/pages/Login'
import NotFound from '@/pages/NotFound'

// Dashboard pages pull in Recharts — split them out of the login bundle.
const Overview = lazy(() => import('@/pages/Overview'))
const CrowdEntries = lazy(() => import('@/pages/CrowdEntries'))

function PageFallback() {
  return <div className="h-40 animate-pulse rounded-lg bg-white/60" aria-label="Loading page" />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to="/overview" replace />} />
              <Route
                path="/overview"
                element={
                  <Suspense fallback={<PageFallback />}>
                    <Overview />
                  </Suspense>
                }
              />
              <Route
                path="/entries"
                element={
                  <Suspense fallback={<PageFallback />}>
                    <CrowdEntries />
                  </Suspense>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
