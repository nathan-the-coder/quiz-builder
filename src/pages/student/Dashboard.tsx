import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  serverTimestamp
} from 'firebase/firestore'
import {
  PlayIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline'
import { db } from '../../lib/firebase'
import { swal } from '../../lib/swal'
import type { Quiz, Subject } from '../../types'

export default function StudentDashboard() {
  const { user: authUser } = useAuth()
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [showResults, setShowResults] = useState(false)
  const [score, setScore] = useState(0)
  const [loading, setLoading] = useState(true)
  const [showFeedback, setShowFeedback] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<string>>(new Set())

  useEffect(() => {
    const subjectsQ = query(collection(db, 'subjects'), where('published', '==', true))
    const subjectsUnsubscribe = onSnapshot(subjectsQ, (snapshot) => {
      const subjectsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Subject[]
      setSubjects(subjectsData)
    })

    const quizzesQ = query(collection(db, 'quizzes'), where('published', '==', true))
    const quizzesUnsubscribe = onSnapshot(quizzesQ, (snapshot) => {
      const quizzesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Quiz[]
      setQuizzes(quizzesData)
      setLoading(false)
    })

    return () => {
      subjectsUnsubscribe()
      quizzesUnsubscribe()
    }
  }, [])

  const getQuizzesForSubject = (subjectId: string) => {
    return quizzes.filter(q => q.subjectId === subjectId)
  }

  const getAllQuestions = (quiz: Quiz) => {
    return quiz.parts.flatMap(part => 
      part.questions.map(q => ({ ...q, partTitle: part.title }))
    )
  }

  const startQuiz = async (quiz: Quiz) => {
    const allQuestions = getAllQuestions(quiz)
    await swal.success(
      'Ready to Start!',
      `This quiz has ${allQuestions.length} questions across ${quiz.parts.length} parts. Take your time!`
    )

    setSelectedQuiz(quiz)
    setCurrentQuestion(0)
    setAnswers({})
    setShowResults(false)
    setScore(0)
    setAnsweredQuestions(new Set())
  }

  const handleAnswer = (answer: string) => {
    const allQuestions = getAllQuestions(selectedQuiz!)
    const questionId = allQuestions[currentQuestion].id
    setAnswers({ ...answers, [questionId]: answer })

    const correct = answer === allQuestions[currentQuestion].correctAnswer
    setIsCorrect(correct)
    setShowFeedback(true)

    setAnsweredQuestions(prev => new Set([...prev, questionId]))

    setTimeout(() => {
      setShowFeedback(false)
      if (currentQuestion < allQuestions.length - 1) {
        handleNextOrSubmit()
      }
    }, 1500)
  }

  const handleNextOrSubmit = () => {
    const allQuestions = getAllQuestions(selectedQuiz!)
    if (currentQuestion < allQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      submitQuiz()
    }
  }

  const submitQuiz = async () => {
    if (!selectedQuiz || !authUser) return

    let totalScore = 0
    let totalPoints = 0
    const allQuestions = getAllQuestions(selectedQuiz)

    allQuestions.forEach((question) => {
      totalPoints += question.points
      const userAnswer = answers[question.id]
      if (userAnswer === question.correctAnswer) {
        totalScore += question.points
      }
    })

    setScore(totalScore)
    setShowResults(true)

    await addDoc(collection(db, 'attempts'), {
      quizId: selectedQuiz.id,
      studentId: authUser.uid,
      answers,
      score: totalScore,
      totalPoints,
      completedAt: serverTimestamp()
    })
  }

  const closeQuiz = () => {
    setSelectedQuiz(null)
    setCurrentQuestion(0)
    setAnswers({})
    setShowResults(false)
    setScore(0)
    setAnsweredQuestions(new Set())
  }

  const publishedSubjectsWithQuizzes = subjects.filter(subject => 
    getQuizzesForSubject(subject.id).length > 0
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#457057] border-t-transparent"></div>
      </div>
    )
  }

  if (selectedQuiz) {
    const allQuestions = getAllQuestions(selectedQuiz)
    const currentQ = allQuestions[currentQuestion]
    const isAnswered = answeredQuestions.has(currentQ.id)
    const currentAnswer = answers[currentQ.id]
    const totalPoints = allQuestions.reduce((sum, q) => sum + q.points, 0)
    const answeredCount = answeredQuestions.size

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-[#457057] p-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-6 mb-4 border border-white/20">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800">{selectedQuiz.title}</h2>
                <p className="text-xs text-slate-500">{answeredCount} of {allQuestions.length} answered</p>
              </div>
              <div className="text-sm font-semibold text-[#457057]">
                {currentQ.partTitle}
              </div>
            </div>

            <div className="h-2 bg-slate-200 rounded-full mb-6 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#457057] to-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${((currentQuestion + 1) / allQuestions.length) * 100}%` }}
              />
            </div>

            {showResults ? (
              <div className="text-center py-8">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  score === totalPoints ? 'bg-gradient-to-br from-yellow-400 to-orange-500' :
                  score >= totalPoints * 0.7 ? 'bg-gradient-to-br from-emerald-400 to-emerald-600' :
                  score >= totalPoints * 0.5 ? 'bg-gradient-to-br from-amber-400 to-amber-600' :
                  'bg-gradient-to-br from-red-400 to-red-600'
                }`}>
                  <span className="text-3xl font-bold text-white">{totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0}%</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">
                  {score === totalPoints ? 'Perfect Score!' :
                   score >= totalPoints * 0.7 ? 'Great Job!' :
                   score >= totalPoints * 0.5 ? 'Good Effort!' : 'Keep Practicing!'}
                </h3>
                <p className="text-lg text-slate-600 mb-2">
                  Score: <span className="font-bold text-[#457057]">{score}</span> / {totalPoints}
                </p>
                <p className="text-sm text-slate-500 mb-6">
                  You got {allQuestions.filter(q => answers[q.id] === q.correctAnswer).length} out of {allQuestions.length} questions correct
                </p>
                <button
                  onClick={closeQuiz}
                  className="px-8 py-3 bg-gradient-to-r from-[#457057] to-emerald-600 text-white rounded-xl font-medium hover:from-[#365843] hover:to-emerald-700 transition-all"
                >
                  Back to Dashboard
                </button>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2 py-1 bg-[#457057] text-white text-xs font-medium rounded-full">
                      Q{currentQuestion + 1}
                    </span>
                    <span className="text-xs text-slate-500">{currentQ.points} point{currentQ.points > 1 ? 's' : ''}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-slate-800 mb-6">
                    {currentQ.text}
                  </h3>

                  {showFeedback && (
                    <div className={`mb-4 p-4 rounded-xl flex items-center gap-3 animate-bounce ${
                      isCorrect ? 'bg-emerald-100 border-2 border-emerald-400' : 'bg-red-100 border-2 border-red-400'
                    }`}>
                      {isCorrect ? (
                        <>
                          <CheckCircleIcon className="w-8 h-8 text-emerald-600" />
                          <span className="font-bold text-emerald-700">Correct! Great job!</span>
                        </>
                      ) : (
                        <>
                          <XCircleIcon className="w-8 h-8 text-red-600" />
                          <span className="font-bold text-red-700">
                            Wrong! The answer was: {currentQ.correctAnswer}
                          </span>
                        </>
                      )}
                    </div>
                  )}

                  {currentQ.type === 'multiple-choice' && (
                    <div className="space-y-2">
                      {currentQ.options?.map((option, index) => {
                        const isSelected = currentAnswer === option
                        const isCorrectOption = option === currentQ.correctAnswer
                        const showCorrect = isAnswered && isCorrectOption
                        const showWrong = isAnswered && isSelected && !isCorrectOption

                        return (
                          <button
                            key={index}
                            onClick={() => !isAnswered && handleAnswer(option)}
                            disabled={isAnswered}
                            className={`w-full p-4 border-2 rounded-xl flex items-center gap-3 transition-all transform hover:scale-[1.01] ${
                              showCorrect ? 'border-emerald-500 bg-emerald-50' :
                              showWrong ? 'border-red-500 bg-red-50' :
                              isSelected ? 'border-[#457057] bg-[#457057]/10' :
                              'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                              showCorrect ? 'bg-emerald-500 text-white' :
                              showWrong ? 'bg-red-500 text-white' :
                              isSelected ? 'bg-[#457057] text-white' : 'bg-slate-200 text-slate-600'
                            }`}>
                              {showCorrect ? '✓' : showWrong ? '✗' : String.fromCharCode(65 + index)}
                            </span>
                            <span className="text-slate-700 font-medium">{option}</span>
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {currentQ.type === 'true-false' && (
                    <div className="flex gap-3">
                      {['True', 'False'].map((option) => {
                        const isSelected = currentAnswer === option.toLowerCase()
                        const isCorrectOption = option.toLowerCase() === currentQ.correctAnswer
                        const showCorrect = isAnswered && isCorrectOption
                        const showWrong = isAnswered && isSelected && !isCorrectOption

                        return (
                          <button
                            key={option}
                            onClick={() => !isAnswered && handleAnswer(option.toLowerCase())}
                            disabled={isAnswered}
                            className={`flex-1 p-5 border-2 rounded-xl font-bold transition-all transform hover:scale-[1.02] ${
                              showCorrect ? 'border-emerald-500 bg-emerald-50 text-emerald-700' :
                              showWrong ? 'border-red-500 bg-red-50 text-red-700' :
                              isSelected ? 'border-[#457057] bg-[#457057]/10 text-[#457057]' :
                              'border-slate-200 hover:border-slate-300 text-slate-700'
                            }`}
                          >
                            {option}
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {currentQ.type === 'short-answer' && (
                    <div>
                      <input
                        type="text"
                        value={currentAnswer || ''}
                        onChange={(e) => !isAnswered && setAnswers({ ...answers, [currentQ.id]: e.target.value })}
                        disabled={isAnswered}
                        onKeyDown={(e) => e.key === 'Enter' && !isAnswered && currentAnswer && handleAnswer(currentAnswer)}
                        className={`w-full px-4 py-4 border-2 rounded-xl text-lg focus:outline-none transition-colors ${
                          isAnswered
                            ? (String(currentAnswer).toLowerCase() === String(currentQ.correctAnswer).toLowerCase()
                              ? 'border-emerald-500 bg-emerald-50'
                              : 'border-red-500 bg-red-50')
                            : 'border-slate-300 focus:border-[#457057]'
                        }` as string}
                        placeholder={isAnswered ? '' : 'Type your answer and press Enter'}
                      />
                      {isAnswered && (
                        <p className={`mt-2 font-medium ${
                          String(currentAnswer).toLowerCase() === String(currentQ.correctAnswer).toLowerCase()
                            ? 'text-emerald-600' : 'text-red-600'
                        }`}>
                          {String(currentAnswer).toLowerCase() === String(currentQ.correctAnswer).toLowerCase()
                            ? '✓ Correct!' : `✗ The answer was: ${currentQ.correctAnswer}`}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex justify-between gap-3">
                  <button
                    onClick={() => {
                      setCurrentQuestion(currentQuestion - 1)
                    }}
                    disabled={currentQuestion === 0}
                    className="px-5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    ← Previous
                  </button>

                  <div className="flex gap-2">
                    {allQuestions.map((_, idx) => (
                      <div
                        key={idx}
                        className={`w-3 h-3 rounded-full transition-colors ${
                          idx === currentQuestion ? 'bg-[#457057]' :
                          answeredQuestions.has(allQuestions[idx].id)
                            ? answers[allQuestions[idx].id] === allQuestions[idx].correctAnswer
                              ? 'bg-emerald-500'
                              : 'bg-red-500'
                            : 'bg-slate-300'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={handleNextOrSubmit}
                    disabled={currentQuestion === allQuestions.length - 1 && !isAnswered}
                    className="px-6 py-2.5 bg-gradient-to-r from-[#457057] to-emerald-600 text-white rounded-lg text-sm font-medium hover:from-[#365843] hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {currentQuestion === allQuestions.length - 1 ? 'Finish!' : 'Next →'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      {publishedSubjectsWithQuizzes.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-xl overflow-hidden bg-slate-100">
            <img src="/src/assets/logo.png" alt="Quiz Builder" className="w-full h-full object-cover opacity-50" />
          </div>
          <h3 className="text-lg font-medium text-slate-800 mb-2">No quizzes available</h3>
          <p className="text-sm text-slate-500">Check back later for new quizzes. Make sure subjects and quizzes are published by the teacher.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {publishedSubjectsWithQuizzes.map((subject) => {
            const subjectQuizzes = getQuizzesForSubject(subject.id)
            
            return (
              <div key={subject.id} className="bg-white rounded-xl border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-800">{subject.title}</h2>
                    <p className="text-sm text-slate-500">{subject.description}</p>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {subjectQuizzes.map((quiz) => {
                    const allQuestions = getAllQuestions(quiz)
                    return (
                      <div key={quiz.id} className="border border-slate-200 rounded-lg p-4 hover:border-[#457057]/50 hover:shadow-lg transition-all group">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-slate-800 group-hover:text-[#457057] transition-colors">{quiz.title}</h3>
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">{quiz.parts?.length || 0} parts</span>
                        </div>
                        <p className="text-sm text-slate-500 mb-3 line-clamp-2">{quiz.description}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 text-xs text-slate-400">
                            <span>{allQuestions.length} questions</span>
                          </div>
                          <button
                            onClick={() => startQuiz(quiz)}
                            className="flex items-center gap-2 bg-gradient-to-r from-[#457057] to-emerald-600 hover:from-[#365843] hover:to-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all transform hover:scale-105"
                          >
                            <PlayIcon className="w-4 h-4" />
                            Start
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
