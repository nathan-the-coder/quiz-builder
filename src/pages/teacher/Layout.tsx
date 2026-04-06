import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { swal } from '../../lib/swal'
import Header from '../../components/Header'

export default function TeacherLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user || user.role !== 'teacher') {
      navigate('/auth')
      return
    }
  }, [user, navigate])

  const handleSignOut = async () => {
    const confirmed = await swal.confirm('Sign Out', 'Are you sure you want to sign out?')
    if (confirmed) {
      await signOut()
      navigate('/auth')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header displayName={user?.displayName} onSignOut={handleSignOut} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  )
}
