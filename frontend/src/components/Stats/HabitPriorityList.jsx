import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import { AlertTriangle, TrendingUp, CheckCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const HabitPriorityList = () => {
    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();

    useEffect(() => {
        const fetchPriority = async () => {
            try {
                const response = await apiClient.get('/stats/habits-priority');
                setHabits(response.data);
            } catch (error) {
                console.error('Error fetching priority habits:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchPriority();
    }, []);

    if (loading) return <div>Loading priorities...</div>;

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'bg-red-50 text-red-700 border-red-200';
            case 'medium': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
            case 'low': return 'bg-green-50 text-green-700 border-green-200';
            default: return 'bg-gray-50 text-gray-700';
        }
    };

    const getPriorityIcon = (priority) => {
        switch (priority) {
            case 'high': return <AlertTriangle size={16} />;
            case 'medium': return <TrendingUp size={16} />;
            case 'low': return <CheckCircle size={16} />;
            default: return null;
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">{t('habitsToReinforce')}</h3>
            <div className="space-y-3">
                {habits.map((habit) => (
                    <div
                        key={habit.id}
                        className={`flex items-center justify-between p-3 rounded-lg border ${getPriorityColor(habit.priority)}`}
                    >
                        <div className="flex items-center space-x-3">
                            {getPriorityIcon(habit.priority)}
                            <span className="font-medium">{habit.name}</span>
                        </div>
                        <div className="text-sm">
                            <span className="font-bold">{habit.completion_rate_7_days}%</span>
                            <span className="opacity-75 ml-1">{t('last7Days')}</span>
                        </div>
                    </div>
                ))}
                {habits.length === 0 && (
                    <p className="text-gray-500 text-sm">No habits data available yet.</p>
                )}
            </div>
        </div>
    );
};

export default HabitPriorityList;
