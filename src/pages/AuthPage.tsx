import { useState } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  setPersistence,
  browserSessionPersistence
} from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'
import { AcademicCapIcon, UserGroupIcon } from '@heroicons/react/24/outline'
import { swal } from '../lib/swal'
import type { UserRole } from '../types'

export default function AuthPage() {
  const [searchParams] = useSearchParams()
  const isRegister = searchParams.get('mode') === 'register'
  const navigate = useNavigate()

  const [city, setCity] = useState('Manila')
  const [role, setRole] = useState<UserRole>('teacher')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault()
    setError('')

    if (isRegister && password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (isRegister && password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    try {
      await setPersistence(auth, browserSessionPersistence)
      if (isRegister) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password)

        await updateProfile(userCredential.user, { displayName: name })

        await setDoc(doc(db, 'users', userCredential.user.uid), {
          uid: userCredential.user.uid,
          email,
          displayName: name,
          role,
          createdAt: serverTimestamp(),
          city
        })

        await swal.success(
          'Account Created!',
          `Welcome ${name}! You're now registered as a ${role}.`
        )

        if (role === 'teacher') {
          navigate('/teacher/dashboard')
        } else {
          navigate('/student/dashboard')
        }
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password)

        try {
          const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid))
          if (userDoc.exists()) {
            const userData = userDoc.data()
            if (userData.role !== role) {
              await auth.signOut()
              setError(`This account is not registered as a ${role}`)
              setLoading(false)
              return
            }
          }
        } catch {
          // Allow sign-in even if Firestore fails (offline/network issues)
        }

        await swal.success('Welcome Back!', 'You have successfully signed in.')

        if (role === 'teacher') {
          navigate('/teacher/dashboard')
        } else {
          navigate('/student/dashboard')
        }
      }
    } catch (err: unknown) {
      console.error(err);
      if (err instanceof Error) {
        if (isRegister) {
          if (err.message.includes('email-already-in-use')) {
            setError('An account with this email already exists')
          } else if (err.message.includes('invalid-email')) {
            setError('Invalid email address')
          } else {
            setError('Failed to create account. Please try again.')
          }
        } else {
          if (err.message.includes('invalid-credential') || err.message.includes('wrong-password') || err.message.includes('user-not-found')) {
            setError('Invalid email or password')
          } else {
            setError('Failed to sign in. Please try again.')
          }
        }
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-30 h-40 mx-auto mb-4 rounded-xl overflow-hidden bg-slate-100">
            <img src="/src/assets/logo.png" alt="Quiz Builder" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-2xl font-semibold text-slate-800 mb-1">
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h1>
          <p className="text-slate-500 text-sm">
            {isRegister ? 'Sign up to get started' : 'Sign in to your account'}
          </p>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-3">
            I am a:
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('teacher')}
              className={`p-4 border-2 rounded-xl flex flex-col items-center gap-2 transition-all ${role === 'teacher'
                  ? 'border-[#457057] bg-[#457057]/10'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
            >
              <AcademicCapIcon className={`w-7 h-7 ${role === 'teacher' ? 'text-[#457057]' : 'text-slate-400'}`} />
              <span className={`text-sm font-medium ${role === 'teacher' ? 'text-[#457057]' : 'text-slate-600'}`}>Teacher</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`p-4 border-2 rounded-xl flex flex-col items-center gap-2 transition-all ${role === 'student'
                  ? 'border-[#457057] bg-[#457057]/10'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
            >
              <UserGroupIcon className={`w-7 h-7 ${role === 'student' ? 'text-[#457057]' : 'text-slate-400'}`} />
              <span className={`text-sm font-medium ${role === 'student' ? 'text-[#457057]' : 'text-slate-600'}`}>Student</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#457057] focus:border-[#457057] transition-colors"
                placeholder="John Doe"
                required={isRegister}
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#457057] focus:border-[#457057] transition-colors"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#457057] focus:border-[#457057] transition-colors"
              placeholder="••••••••"
              required
            />
          </div>

          {isRegister && (
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 mb-1.5">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#457057] focus:border-[#457057] transition-colors"
                placeholder="••••••••"
                required={isRegister}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-[#457057] hover:bg-[#365843] text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (isRegister ? 'Creating account...' : 'Signing in...') : (isRegister ? 'Create Account' : 'Sign In')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-500">
            {isRegister ? 'Already have an account? ' : "Don't have an account? "}
            <Link
              to={isRegister ? '/auth' : '/auth?mode=register'}
              className="text-[#457057] hover:text-[#365843] font-medium"
            >
              {isRegister ? 'Sign in' : 'Sign up'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
