export type UserRole = 'teacher' | 'student'

export interface User {
  uid: string
  email: string
  displayName: string
  role: UserRole
  createdAt: string
  city: string
  quizzesCompleted?: number
  totalCorrectAnswers?: number
}

export interface Subject {
  id: string
  title: string
  description: string
  teacherId: string
  createdAt: string
  published: boolean
}

export interface QuizPart {
  id: string
  title: string
  questions: Question[]
}

export interface Quiz {
  id: string
  title: string
  description: string
  teacherId: string
  subjectId: string
  parts: QuizPart[]
  createdAt: string
  published: boolean
}

export interface Question {
  id: string
  text: string
  type: 'multiple-choice' | 'true-false' | 'short-answer'
  options?: string[]
  correctAnswer: string | string[]
  points: number
}

export interface QuizAttempt {
  id: string
  quizId: string
  studentId: string
  answers: Record<string, string | string[]>
  score: number
  totalPoints: number
  completedAt: string
}