import { BookOpenIcon, CheckCircleIcon, PencilIcon, PlusIcon, TrashIcon, XCircleIcon } from "@heroicons/react/24/outline"
import { swal } from '../../lib/swal'
import type { Subject as SubjectType, User } from '../../types'
import { useEffect, useState } from "react"
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, updateDoc, where } from "firebase/firestore"
import { db } from "../../lib/firebase"
import QuizListSection from "./QuizListSection"

interface SubjectSectionProps {
    user: User | null;
}

export default function SubjectSection({ user }: SubjectSectionProps) {
    const [subjects, setSubjects] = useState<SubjectType[]>([])
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [selectedSubject, setSelectedSubject] = useState<SubjectType | null>(null)
    const [selectedSubjectForQuizzes, setSelectedSubjectForQuizzes] = useState<SubjectType | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!user?.uid) return
        const q = query(collection(db, 'subjects'), where('teacherId', '==', user.uid))
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const subjectsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as SubjectType[]
            setSubjects(subjectsData)
            setLoading(false)
        })
        return () => unsubscribe()
    }, [user?.uid])

    const handleCreateSubject = () => {
        setSelectedSubject(null)
        setShowCreateModal(true)
    }

    const handleEditSubject = (subject: SubjectType) => {
        setSelectedSubject(subject)
        setShowCreateModal(true)
    }

    const handleDeleteSubject = async (subjectId: string) => {
        const confirmed = await swal.confirm('Delete Subject', 'Are you sure you want to delete this subject? All associated quizzes will also be deleted. This action cannot be undone.')
        if (confirmed) {
            try {
                await deleteDoc(doc(db, 'subjects', subjectId))
                setSubjects(subjects.filter(s => s.id !== subjectId))
                await swal.success('Deleted!', 'Subject has been deleted.')
            } catch {
                swal.error('Error', 'Failed to delete the subject.')
            }
        }
    }

    const handleTogglePublish = async (subject: SubjectType) => {
        try {
            const newPublishStatus = !subject.published
            await updateDoc(doc(db, 'subjects', subject.id), {
                published: newPublishStatus
            })

            setSubjects(subjects.map(s => s.id === subject.id ? { ...s, published: newPublishStatus } : s))

            if (newPublishStatus) {
                await swal.success('Published!', 'Subject is now visible to students.')
            } else {
                await swal.success('Unpublished!', 'Subject is no longer visible to students.')
            }
        } catch {
            swal.error('Error', 'Failed to update subject status.')
        }
    }

    if (selectedSubjectForQuizzes) {
        return (
            <QuizListSection 
                user={user} 
                subject={selectedSubjectForQuizzes}
                onBack={() => setSelectedSubjectForQuizzes(null)}
            />
        )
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
                    <h2 className="text-xl font-semibold text-slate-800">My Subjects</h2>
                    <p className="text-sm text-slate-500">Create and manage your subjects</p>
                </div>
                <button
                    onClick={handleCreateSubject}
                    className="flex items-center gap-2 bg-[#457057] hover:bg-[#365843] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                    <PlusIcon className="w-4 h-4" />
                    Create Subject
                </button>
            </div>

            {subjects.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
                    <div className="w-14 h-14 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                        <BookOpenIcon className="w-7 h-7 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-800 mb-2">No subjects yet</h3>
                    <p className="text-sm text-slate-500 mb-4">Create your first subject to get started</p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {subjects.map((subject) => (
                        <div key={subject.id} className="bg-white rounded-xl border border-slate-200 p-5 hover:border-slate-300 transition-colors">
                            <div className="flex justify-between items-start mb-3">
                                <h3 className="font-medium text-slate-800">{subject.title}</h3>
                                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${subject.published
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-slate-100 text-slate-600'
                                    }`}>
                                    {subject.published ? 'Published' : 'Draft'}
                                </span>
                            </div>
                            <p className="text-sm text-slate-500 mb-4">{subject.description}</p>
                            <button
                                onClick={() => setSelectedSubjectForQuizzes(subject)}
                                className="w-full mb-3 py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                            >
                                <BookOpenIcon className="w-4 h-4" />
                                View Quizzes
                            </button>
                            <div className="flex gap-3 pt-3 border-t border-slate-100">
                                <button
                                    onClick={() => handleEditSubject(subject)}
                                    className="flex items-center gap-1 text-[#457057] hover:text-[#365843] text-sm font-medium"
                                >
                                    <PencilIcon className="w-3.5 h-3.5" />
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleTogglePublish(subject)}
                                    className={`flex items-center gap-1 text-sm font-medium ${subject.published ? 'text-slate-500 hover:text-slate-700' : 'text-[#457057] hover:text-[#365843]'
                                        }`}
                                >
                                    {subject.published ? (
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
                                    onClick={() => handleDeleteSubject(subject.id)}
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
                <SubjectModal
                    subject={selectedSubject}
                    teacherId={user.uid}
                    onClose={() => setShowCreateModal(false)}
                />
            )}
        </>
    )
}

function SubjectModal({
    subject,
    teacherId,
    onClose
}: {
    subject: SubjectType | null
    teacherId: string
    onClose: () => void
}) {
    const [title, setTitle] = useState(subject?.title || '')
    const [description, setDescription] = useState(subject?.description || '')
    const [saving, setSaving] = useState(false)

    const handleSave = async () => {
        if (!title.trim()) {
            await swal.error('Error', 'Please enter a subject title')
            return
        }

        setSaving(true)

        try {
            const subjectData = {
                title,
                description,
                teacherId,
                createdAt: subject?.createdAt || new Date().toISOString(),
                published: subject?.published || false
            }

            if (subject?.id) {
                await updateDoc(doc(db, 'subjects', subject.id), subjectData)
            } else {
                await addDoc(collection(db, 'subjects'), subjectData)
            }

            onClose()
            await swal.success('Saved!', subject ? 'Subject has been updated.' : 'New subject has been created.')
        } catch {
            console.error('Error saving subject:',)
            await swal.error('Error', 'Failed to save subject. Please try again.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto my-8">
                <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-slate-800">
                        {subject ? 'Edit Subject' : 'Create New Subject'}
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-6 space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#457057] focus:border-[#457057] transition-colors"
                            placeholder="Enter subject title"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#457057] focus:border-[#457057] transition-colors"
                            placeholder="Enter subject description"
                            rows={3}
                        />
                    </div>
                </div>

                <div className="sticky bottom-0 bg-slate-50 border-t border-slate-200 px-6 py-4 flex justify-end gap-3">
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
                        className="px-4 py-2 bg-[#457057] text-white rounded-lg text-sm hover:bg-[#365843] disabled:opacity-50 transition-colors"
                    >
                        {saving ? 'Saving...' : 'Save Subject'}
                    </button>
                </div>
            </div>
        </div>
    )
}