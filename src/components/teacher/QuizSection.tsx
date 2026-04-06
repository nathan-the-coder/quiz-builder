import { BookOpenIcon, CheckCircleIcon, PencilIcon, PlusIcon, TrashIcon, XCircleIcon, ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/outline"
import { swal } from '../../lib/swal'
import type { Quiz, Subject, User, QuizPart } from '../../types'
import { useEffect, useState } from "react"
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, updateDoc, where } from "firebase/firestore"
import { db } from "../../lib/firebase"

interface QuizSectionProps {
    user: User | null;
}

export default function QuizSection({ user }: QuizSectionProps) {
    const [quizzes, setQuizzes] = useState<Quiz[]>([])
    const [subjects, setSubjects] = useState<Subject[]>([])
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!user?.uid) return
        const subjectsQ = query(collection(db, 'subjects'), where('teacherId', '==', user.uid))
        const subjectsUnsubscribe = onSnapshot(subjectsQ, (snapshot) => {
            const subjectsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Subject[]
            setSubjects(subjectsData)
        })

        const q = query(collection(db, 'quizzes'), where('teacherId', '==', user.uid))
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const quizzesData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Quiz[]
            setQuizzes(quizzesData)
            setLoading(false)
        })
        return () => {
            subjectsUnsubscribe()
            unsubscribe()
        }
    }, [user?.uid])

    const handleCreateQuiz = () => {
        setSelectedQuiz(null)
        setShowCreateModal(true)
    }

    const handleEditQuiz = (quiz: Quiz) => {
        setSelectedQuiz(quiz)
        setShowCreateModal(true)
    }

    const handleDeleteQuiz = async (quizId: string) => {
        const confirmed = await swal.confirm('Delete Quiz', 'Are you sure you want to delete this quiz? This action cannot be undone.')
        if (confirmed) {
            try {
                await deleteDoc(doc(db, 'quizzes', quizId))
                // Update local state so the UI removes the item immediately
                setQuizzes(quizzes.filter(q => q.id !== quizId))
                await swal.success('Deleted!', 'Quiz has been deleted.')
            } catch {
                swal.error('Error', 'Failed to delete the quiz.')
            }
        }
    }

    const handleTogglePublish = async (quiz: Quiz) => {
        try {
            const newPublishStatus = !quiz.published
            await updateDoc(doc(db, 'quizzes', quiz.id), {
                published: newPublishStatus
            })

            // Update local state
            setQuizzes(quizzes.map(q => q.id === quiz.id ? { ...q, published: newPublishStatus } : q))

            if (newPublishStatus) {
                await swal.success('Published!', 'Quiz is now visible to students.')
            } else {
                await swal.success('Unpublished!', 'Quiz is no longer visible to students.')
            }
        } catch {
            swal.error('Error', 'Failed to update quiz status.')
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary border-t-transparent"></div>
            </div>
        )
    }

    return (
        <>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-xl font-semibold text-slate-800">My Quizzes</h2>
                    <p className="text-sm text-slate-500">Create and manage your quizzes</p>
                </div>
                <button
                    onClick={handleCreateQuiz}
                    className="flex items-center gap-2 bg-[#457057] hover:bg-[#365843] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                    <PlusIcon className="w-4 h-4" />
                    Create Quiz
                </button>
            </div>

            {quizzes.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
                    <div className="w-14 h-14 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                        <BookOpenIcon className="w-7 h-7 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-800 mb-2">No quizzes yet</h3>
                    <p className="text-sm text-slate-500 mb-4">Create your first quiz to get started</p>
                    <button
                        onClick={handleCreateQuiz}
                        className="inline-flex items-center gap-2 bg-[#457057] hover:bg-[#365843] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                        <PlusIcon className="w-4 h-4" />
                        Create Quiz
                    </button>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {quizzes.map((quiz) => (
                        <div key={quiz.id} className="bg-white rounded-xl border border-slate-200 p-5 hover:border-slate-300 transition-colors">
                            <div className="flex justify-between items-start mb-3">
                                <h3 className="font-medium text-slate-800">{quiz.title}</h3>
                                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${quiz.published
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-slate-100 text-slate-600'
                                    }`}>
                                    {quiz.published ? 'Published' : 'Draft'}
                                </span>
                            </div>
                            <p className="text-sm text-slate-500 mb-3">{quiz.description}</p>
                            <div className="text-xs text-slate-400 mb-3">
                                {quiz.parts?.length || 0} parts
                            </div>
                            <div className="flex gap-3 pt-2 border-t border-slate-100">
                                <button
                                    onClick={() => handleEditQuiz(quiz)}
                                    className="flex items-center gap-1 text-[#457057] hover:text-[#365843] text-sm font-medium"
                                >
                                    <PencilIcon className="w-3.5 h-3.5" />
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleTogglePublish(quiz)}
                                    className={`flex items-center gap-1 text-sm font-medium ${quiz.published ? 'text-slate-500 hover:text-slate-700' : 'text-[#457057] hover:text-[#365843]'
                                        }`}
                                >
                                    {quiz.published ? (
                                        <>
                                            <XCircleIcon className="w-3.5 h-3.5" />
                                            Unpublish
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircleIcon className="w-3.5 h-3.5" />
                                            Publish
                                        </>
                                    )}
                                </button>
                                <button
                                    onClick={() => handleDeleteQuiz(quiz.id)}
                                    className="flex items-center gap-1 text-red-600 hover:text-red-700 text-sm ml-auto"
                                >
                                    <TrashIcon className="w-3.5 h-3.5" />
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showCreateModal && user && (
                <QuizModal
                    quiz={selectedQuiz}
                    teacherId={user.uid}
                    subjects={subjects}
                    onClose={() => setShowCreateModal(false)}
                />
            )}
        </>
    )
}

function QuizModal({
    quiz,
    teacherId,
    subjects,
    onClose
}: {
    quiz: Quiz | null
    teacherId: string
    subjects: Subject[]
    onClose: () => void
}) {
    const [title, setTitle] = useState(quiz?.title || '')
    const [description, setDescription] = useState(quiz?.description || '')
    const [subjectId, setSubjectId] = useState(quiz?.subjectId || '')
    const [parts, setParts] = useState<QuizPart[]>(quiz?.parts || [
        {
            id: '1',
            title: 'Test I',
            questions: [{ id: '1', text: '', type: 'multiple-choice', options: ['', '', '', ''], correctAnswer: '', points: 1 }]
        }
    ])
    const [saving, setSaving] = useState(false)
    const [expandedPart, setExpandedPart] = useState<string | null>('1')

    const partOptions = ['Test I', 'Test II', 'Test III', 'Test IV', 'Test V', 'Test VI', 'Test VII', 'Test VIII', 'Test IX', 'Test X']

    const addPart = () => {
        const nextPartTitle = partOptions[parts.length] || `Part ${parts.length + 1}`
        const newId = Date.now().toString()
        setParts([
            ...parts,
            {
                id: newId,
                title: nextPartTitle,
                questions: [{ id: Date.now().toString() + '-1', text: '', type: 'multiple-choice', options: ['', '', '', ''], correctAnswer: '', points: 1 }]
            }
        ])
        setExpandedPart(newId)
    }

    const removePart = (partId: string) => {
        if (parts.length === 1) {
            swal.error('Error', 'A quiz must have at least one part.')
            return
        }
        setParts(parts.filter(p => p.id !== partId))
    }

    const updatePartTitle = (partId: string, title: string) => {
        setParts(parts.map(p => p.id === partId ? { ...p, title } : p))
    }

    const addQuestion = (partId: string) => {
        setParts(parts.map(p => {
            if (p.id === partId) {
                return {
                    ...p,
                    questions: [
                        ...p.questions,
                        {
                            id: Date.now().toString(),
                            text: '',
                            type: 'multiple-choice' as const,
                            options: ['', '', '', ''],
                            correctAnswer: '',
                            points: 1
                        }
                    ]
                }
            }
            return p
        }))
    }

    const updateQuestion = (partId: string, questionIndex: number, field: string, value: unknown) => {
        setParts(parts.map(p => {
            if (p.id === partId) {
                const updatedQuestions = [...p.questions]
                updatedQuestions[questionIndex] = { ...updatedQuestions[questionIndex], [field]: value }
                return { ...p, questions: updatedQuestions }
            }
            return p
        }))
    }

    const updateOption = (partId: string, questionIndex: number, optionIndex: number, value: string) => {
        setParts(parts.map(p => {
            if (p.id === partId) {
                const updatedQuestions = [...p.questions]
                const options = [...(updatedQuestions[questionIndex].options || [])]
                options[optionIndex] = value
                updatedQuestions[questionIndex] = { ...updatedQuestions[questionIndex], options }
                return { ...p, questions: updatedQuestions }
            }
            return p
        }))
    }

    const removeQuestion = (partId: string, questionIndex: number) => {
        setParts(parts.map(p => {
            if (p.id === partId) {
                return {
                    ...p,
                    questions: p.questions.filter((_, i) => i !== questionIndex)
                }
            }
            return p
        }))
    }

    const handleSave = async () => {
        if (!title.trim()) {
            await swal.error('Error', 'Please enter a quiz title')
            return
        }
        if (!subjectId) {
            await swal.error('Error', 'Please select a subject')
            return
        }

        setSaving(true)

        try {
            const quizData = {
                title,
                description,
                teacherId,
                subjectId,
                parts: parts.map(p => ({
                    ...p,
                    questions: p.questions.filter(q => q.text.trim())
                })).filter(p => p.questions.length > 0),
                createdAt: quiz?.createdAt || new Date().toISOString(),
                published: quiz?.published || false
            }

            if (quizData.parts.length === 0) {
                throw new Error('Quiz must have at least one part with at least one question.')
            }

            if (quiz?.id) {
                await updateDoc(doc(db, 'quizzes', quiz.id), quizData)
            } else {
                await addDoc(collection(db, 'quizzes'), quizData)
            }

            onClose()
            await swal.success('Saved!', quiz ? 'Quiz has been updated.' : 'New quiz has been created.')
        } catch (error) {
            console.error('Error saving quiz:', error)
            const message = error instanceof Error ? error.message : 'Failed to save quiz. Please try again.'
            await swal.error('Error', message)
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto my-8">
                <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center z-10">
                    <h2 className="text-lg font-semibold text-slate-800">
                        {quiz ? 'Edit Quiz' : 'Create New Quiz'}
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#457057] focus:border-[#457057] transition-colors"
                                placeholder="Enter quiz title"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Subject</label>
                            <select
                                value={subjectId}
                                onChange={(e) => setSubjectId(e.target.value)}
                                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#457057] focus:border-[#457057] bg-white"
                            >
                                <option value="">Select a subject</option>
                                {subjects.map((subject) => (
                                    <option key={subject.id} value={subject.id}>
                                        {subject.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#457057] focus:border-[#457057] transition-colors"
                            placeholder="Enter quiz description"
                            rows={2}
                        />
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-base font-semibold text-slate-800">Quiz Parts</h3>
                            <button
                                type="button"
                                onClick={addPart}
                                className="flex items-center gap-1.5 text-sm font-medium text-[#457057] hover:text-[#365843]"
                            >
                                <PlusIcon className="w-4 h-4" />
                                Add Part
                            </button>
                        </div>

                        {parts.map((part) => (
                            <div key={part.id} className="border border-slate-200 rounded-xl overflow-hidden">
                                <div
                                    className="bg-slate-50 px-4 py-3 flex justify-between items-center cursor-pointer hover:bg-slate-100 transition-colors"
                                    onClick={() => setExpandedPart(expandedPart === part.id ? null : part.id)}
                                >
                                    <div className="flex items-center gap-3 flex-1" onClick={e => e.stopPropagation()}>
                                        <select
                                            value={part.title}
                                            onChange={(e) => updatePartTitle(part.id, e.target.value)}
                                            className="bg-transparent font-medium text-slate-800 border-none focus:ring-0 p-0"
                                        >
                                            {partOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                            {!partOptions.includes(part.title) && <option value={part.title}>{part.title}</option>}
                                        </select>
                                        <span className="text-xs text-slate-400">• {part.questions.length} questions</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={(e) => { e.stopPropagation(); removePart(part.id); }}
                                            className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                                        >
                                            <TrashIcon className="w-4 h-4" />
                                        </button>
                                        {expandedPart === part.id ? <ChevronUpIcon className="w-4 h-4 text-slate-400" /> : <ChevronDownIcon className="w-4 h-4 text-slate-400" />}
                                    </div>
                                </div>

                                {expandedPart === part.id && (
                                    <div className="p-4 bg-white space-y-4">
                                        {part.questions.map((question, qIndex) => (
                                            <div key={question.id} className="border border-slate-100 rounded-lg p-4 bg-slate-50/50">
                                                <div className="flex justify-between items-start mb-3">
                                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Question {qIndex + 1}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeQuestion(part.id, qIndex)}
                                                        className="text-slate-400 hover:text-red-600"
                                                    >
                                                        <TrashIcon className="w-4 h-4" />
                                                    </button>
                                                </div>

                                                <input
                                                    type="text"
                                                    value={question.text}
                                                    onChange={(e) => updateQuestion(part.id, qIndex, 'text', e.target.value)}
                                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg mb-3 focus:ring-2 focus:ring-[#457057] focus:border-[#457057] transition-colors bg-white"
                                                    placeholder="Enter question text"
                                                />

                                                <div className="flex flex-wrap gap-3 mb-3">
                                                    <select
                                                        value={question.type}
                                                        onChange={(e) => updateQuestion(part.id, qIndex, 'type', e.target.value)}
                                                        className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#457057] focus:border-[#457057] bg-white text-sm"
                                                    >
                                                        <option value="multiple-choice">Multiple Choice</option>
                                                        <option value="true-false">True/False</option>
                                                        <option value="short-answer">Short Answer</option>
                                                    </select>

                                                    <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-lg px-2">
                                                        <input
                                                            type="number"
                                                            value={question.points}
                                                            onChange={(e) => updateQuestion(part.id, qIndex, 'points', parseInt(e.target.value) || 1)}
                                                            className="w-12 text-center focus:outline-none text-sm"
                                                            min={1}
                                                        />
                                                        <span className="text-xs text-slate-400 pr-1">pts</span>
                                                    </div>
                                                </div>

                                                {question.type === 'multiple-choice' && (
                                                    <div className="space-y-2">
                                                        {question.options?.map((option, oIndex) => (
                                                            <div key={oIndex} className="flex items-center gap-2">
                                                                <input
                                                                    type="radio"
                                                                    name={`correct-${question.id}`}
                                                                    checked={question.correctAnswer === option && option !== ''}
                                                                    onChange={() => updateQuestion(part.id, qIndex, 'correctAnswer', option)}
                                                                    className="text-[#457057] focus:ring-[#457057]"
                                                                />
                                                                <input
                                                                    type="text"
                                                                    value={option}
                                                                    onChange={(e) => updateOption(part.id, qIndex, oIndex, e.target.value)}
                                                                    className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg focus:ring-1 focus:ring-[#457057] focus:border-[#457057] transition-colors bg-white text-sm"
                                                                    placeholder={`Option ${oIndex + 1}`}
                                                                />
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {question.type === 'true-false' && (
                                                    <div className="flex gap-4 p-2 bg-white border border-slate-200 rounded-lg w-fit">
                                                        <label className="flex items-center gap-2 cursor-pointer">
                                                            <input
                                                                type="radio"
                                                                name={`correct-${question.id}`}
                                                                checked={question.correctAnswer === 'true'}
                                                                onChange={() => updateQuestion(part.id, qIndex, 'correctAnswer', 'true')}
                                                                className="text-[#457057] focus:ring-[#457057]"
                                                            />
                                                            <span className="text-sm text-slate-700">True</span>
                                                        </label>
                                                        <label className="flex items-center gap-2 cursor-pointer">
                                                            <input
                                                                type="radio"
                                                                name={`correct-${question.id}`}
                                                                checked={question.correctAnswer === 'false'}
                                                                onChange={() => updateQuestion(part.id, qIndex, 'correctAnswer', 'false')}
                                                                className="text-[#457057] focus:ring-[#457057]"
                                                            />
                                                            <span className="text-sm text-slate-700">False</span>
                                                        </label>
                                                    </div>
                                                )}

                                                {question.type === 'short-answer' && (
                                                    <input
                                                        type="text"
                                                        value={question.correctAnswer as string}
                                                        onChange={(e) => updateQuestion(part.id, qIndex, 'correctAnswer', e.target.value)}
                                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#457057] focus:border-[#457057] transition-colors bg-white text-sm"
                                                        placeholder="Enter correct answer"
                                                    />
                                                )}
                                            </div>
                                        ))}
                                        <button
                                            type="button"
                                            onClick={() => addQuestion(part.id)}
                                            className="w-full py-2 border-2 border-dashed border-slate-200 rounded-lg text-sm text-slate-500 hover:border-slate-300 hover:text-slate-600 transition-all flex items-center justify-center gap-2"
                                        >
                                            <PlusIcon className="w-4 h-4" />
                                            Add Question to {part.title}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="sticky bottom-0 bg-slate-50 border-t border-slate-200 px-6 py-4 flex justify-end gap-3 z-10">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={saving}
                        className="px-4 py-2 bg-[#457057] text-white rounded-lg text-sm hover:bg-[#365843] disabled:opacity-50 transition-colors shadow-sm"
                    >
                        {saving ? 'Saving...' : 'Save Quiz'}
                    </button>
                </div>
            </div>
        </div>
    )
}
