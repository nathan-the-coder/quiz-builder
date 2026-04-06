import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AuthPage from './pages/AuthPage'
import StudentLayout from './pages/student/Layout'
import StudentDashboard from './pages/student/Dashboard'
import TeacherLayout from './pages/teacher/Layout'
import TeacherDashboard from './pages/teacher/Dashboard'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />

        <Route path="/teacher" element={<ProtectedRoute />}>
          <Route element={<TeacherLayout />}>
            <Route path='/teacher/dashboard' element={<TeacherDashboard />} />
          </Route>
        </Route>

        <Route path="/student" element={<ProtectedRoute />}>
          <Route element={<StudentLayout />}>
            <Route path='/student/dashboard' element={<StudentDashboard />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
