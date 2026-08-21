import { Routes, Route } from 'react-router-dom'
import { PublicLayout } from '@/layouts/PublicLayout'
import { AppLayout } from '@/layouts/AppLayout'
import { ProtectedRoute } from '@/layouts/ProtectedRoute'
import { ToastViewport } from '@/components/ui/Toast'

import { Landing } from '@/pages/Landing'
import { Login } from '@/pages/Login'
import { Register } from '@/pages/Register'
import { UserDashboard } from '@/pages/UserDashboard'
import { ReportIssue } from '@/pages/ReportIssue'
import { EditIssue } from '@/pages/EditIssue'
import { IssueDetails } from '@/pages/IssueDetails'
import { AdminDashboard } from '@/pages/AdminDashboard'
import { ManageIssues } from '@/pages/ManageIssues'
import { NotFound } from '@/pages/NotFound'

function App() {
  return (
    <>
      <Routes>
        {/* Public */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Authenticated (any role) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/issues/new" element={<ReportIssue />} />
            <Route path="/issues/:id" element={<IssueDetails />} />
            <Route path="/issues/:id/edit" element={<EditIssue />} />
          </Route>
        </Route>

        {/* User only */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<UserDashboard />} />
          </Route>
        </Route>

        {/* Admin only */}
        <Route element={<ProtectedRoute requireAdmin />}>
          <Route element={<AppLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/issues" element={<ManageIssues />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
      <ToastViewport />
    </>
  )
}

export default App
