import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import HabitCard from '../components/Habits/HabitCard';
import { Activity, Target, Trophy } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import ScoreChart from '../components/Stats/ScoreChart';

const DashboardPage = () => {
    const [stats, setStats] = useState(null);
    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();

    const fetchData = async () => {
        try {
            const [statsRes, habitsRes] = await Promise.all([
                apiClient.get('/stats/overview'),
                apiClient.get('/habits')
            ]);
            setStats(statsRes.data);
            setHabits(habitsRes.data);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (loading) return <div className="p-6">Loading...</div>;

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">{t('dashboard')}</h1>
                <p className="text-gray-500">{t('dailyOverview')}</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
                    <div className="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
                        <Activity size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">{t('activeHabits')}</p>
                        <p className="text-2xl font-bold text-gray-900">{stats?.totalActiveHabits || 0}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
                    <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                        <Target size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">{t('pendingGoals')}</p>
                        <p className="text-2xl font-bold text-gray-900">{stats?.pendingGoals || 0}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
                    <div className="p-3 bg-yellow-100 text-yellow-600 rounded-lg">
                        <Trophy size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">{t('completionRate')}</p>
                        <p className="text-2xl font-bold text-gray-900">{stats?.completionRate || 0}%</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
                    <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
                        <Activity size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Daily Score</p>
                        <p className="text-2xl font-bold text-gray-900">{stats?.dailyScore || 0}</p>
                    </div>
                </div>
            </div>

            {/* Score History Chart */}
            <ScoreChart />

            {/* Today's Habits */}
            <div>
                <h2 className="text-lg font-bold text-gray-900 mb-4">{t('yourHabits')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {habits.slice(0, 6).map((habit) => (
                        <HabitCard
                            key={habit.id}
                            habit={habit}
                            onUpdate={fetchData}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
