import MapSection from "../../components/teacher/MapSection";
import WeatherSection from "../../components/teacher/WeatherSection";
import SubjectSection from "../../components/teacher/SubjectSection";
import HistorySection from "../../components/teacher/HistorySection";
import { useAuth } from "../../hooks/useAuth";
import { useState } from "react";

export default function TeacherDashboard() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'subjects' | 'history' | 'map' | 'weather'>('subjects');

    return (
        <section>
            <div className="flex gap-2 mb-6">
                <button
                    onClick={() => setActiveTab('subjects')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === 'subjects'
                            ? 'bg-[#457057] text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                >
                    Subjects
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === 'history'
                            ? 'bg-[#457057] text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                >
                    History
                </button>
                <button
                    onClick={() => setActiveTab('map')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === 'map'
                            ? 'bg-[#457057] text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                >
                    Map
                </button>
                <button
                    onClick={() => setActiveTab('weather')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === 'weather'
                            ? 'bg-[#457057] text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                >
                    Weather
                </button>
            </div>

            {activeTab === 'subjects' ? (
                <SubjectSection user={user} />
            ) : activeTab === 'history' ? (
                <HistorySection user={user} />
            ) : activeTab === 'map' ? (
                <MapSection />
            ) : (
                <WeatherSection city={user?.city || 'Manila'} />
            )}
        </section>
    );
}