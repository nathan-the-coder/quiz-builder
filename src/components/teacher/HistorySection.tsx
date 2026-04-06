import { ClockIcon, BookOpenIcon, UserGroupIcon, ChartBarIcon } from "@heroicons/react/24/outline"
import type { User, Quiz as QuizType } from '../../types'
import { useEffect, useState } from "react"
import { collection, getDocs, onSnapshot, query, where, orderBy } from "firebase/firestore"
import { db } from "../../lib/firebase"

interface HistorySectionProps {
    user: User | null;
}

interface QuizAttempt {
    id: string
    quizId: string
    studentId: string
    score: number
    totalPoints: number
    completedAt: string
    quizTitle?: string
    studentName?: string
}

interface Subject {
    id: string
    title: string
}

export default function HistorySection({ user }: HistorySectionProps) {
    const [attempts, setAttempts] = useState<QuizAttempt[]>([])
    const [subjects, setSubjects] = useState<Subject[]>([])
    const [quizzes, setQuizzes] = useState<QuizType[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedSubject, setSelectedSubject] = useState<string>('all')

    useEffect(() => {
        if (!user?.uid) return

        const subjectsQ = query(collection(db, 'subjects'), where('teacherId', '==', user.uid))
        const subjectsUnsubscribe = onSnapshot(subjectsQ, async (subjectsSnapshot) => {
            const subjectsData = subjectsSnapshot.docs.map(doc => ({
                id: doc.id,
                title: doc.data().title
            })) as Subject[]
            setSubjects(subjectsData)

            const quizQ = query(collection(db, 'quizzes'), where('teacherId', '==', user.uid))
            const quizSnapshot = await getDocs(quizQ)
            const quizzesData = quizSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as QuizType[]
            setQuizzes(quizzesData)
        })

        const attemptsQ = query(
            collection(db, 'attempts'),
            orderBy('completedAt', 'desc')
        )
        const attemptsUnsubscribe = onSnapshot(attemptsQ, async (attemptsSnapshot) => {
            const attemptsData = await Promise.all(
                attemptsSnapshot.docs.map(async (doc) => {
                    const data = doc.data()
                    const quiz = quizzes.find(q => q.id === data.quizId)
                    return {
                        id: doc.id,
                        ...data,
                        quizTitle: quiz?.title || 'Unknown Quiz',
                        completedAt: data.completedAt?.toDate?.()?.toISOString() || new Date().toISOString()
                    } as QuizAttempt
                })
            )
            setAttempts(attemptsData)
            setLoading(false)
        })

        return () => {
            subjectsUnsubscribe()
            attemptsUnsubscribe()
        }
    }, [user?.uid, quizzes])

    const filteredAttempts = attempts.filter(attempt => {
        if (!attempt.quizId) return false
        const quiz = quizzes.find(q => q.id === attempt.quizId)
        if (!quiz) return false
        if (selectedSubject !== 'all' && quiz.subjectId !== selectedSubject) return false
        return quiz.teacherId === user?.uid
    })

    const totalAttempts = filteredAttempts.length
    const averageScore = totalAttempts > 0
        ? Math.round(filteredAttempts.reduce((sum, a) => sum + (a.score / a.totalPoints) * 100, 0) / totalAttempts)
        : 0
    const totalStudents = new Set(filteredAttempts.map(a => a.studentId)).size

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary border-t-transparent"></div>
            </div>
        )
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-semibold text-slate-800">Quiz History</h2>
                    <p className="text-sm text-slate-500">View student attempts and performance</p>
                </div>
                <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#457057] focus:border-[#457057] bg-white"
                >
                    <option value="all">All Subjects</option>
                    {subjects.map(subject => (
                        <option key={subject.id} value={subject.id}>
                            {subject.title}
                        </option>
                    ))}
                </select>
            </div>

            <div className="grid gap-4 md:grid-cols-3 mb-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                            <ChartBarIcon className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-slate-800">{totalAttempts}</p>
                            <p className="text-sm text-slate-500">Total Attempts</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <BookOpenIcon className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-slate-800">{averageScore}%</p>
                            <p className="text-sm text-slate-500">Average Score</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <UserGroupIcon className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-slate-800">{totalStudents}</p>
                            <p className="text-sm text-slate-500">Unique Students</p>
                        </div>
                    </div>
                </div>
            </div>

            {filteredAttempts.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
                    <div className="w-14 h-14 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                        <ClockIcon className="w-7 h-7 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-800 mb-2">No history yet</h3>
                    <p className="text-sm text-slate-500">Student attempts will appear here</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Quiz</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Student ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Score</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {filteredAttempts.map((attempt) => {
                                const percentage = Math.round((attempt.score / attempt.totalPoints) * 100)
                                return (
                                    <tr key={attempt.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-slate-800">{attempt.quizTitle}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{attempt.studentId.slice(0, 8)}...</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                percentage >= 70 ? 'bg-emerald-100 text-emerald-700' :
                                                percentage >= 50 ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-red-100 text-red-700'
                                            }`}>
                                                {attempt.score}/{attempt.totalPoints} ({percentage}%)
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            {new Date(attempt.completedAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}