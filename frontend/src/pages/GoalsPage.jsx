import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import GoalCard from '../components/Goals/GoalCard';
import GoalForm from '../components/Goals/GoalForm';
import { Plus } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const GoalsPage = () => {
    const [goals, setGoals] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();

    const fetchGoals = async () => {
        try {
            const response = await apiClient.get('/goals');
            setGoals(response.data);
        } catch (error) {
            console.error('Error fetching goals:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGoals();
    }, []);

    const handleSuccess = () => {
        setShowForm(false);
        fetchGoals();
    };

    const handleDelete = (id) => {
        setGoals(goals.filter(g => g.id !== id));
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{t('myGoals')}</h1>
                    <p className="text-gray-500 mt-1">{t('setTargets')}</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    <Plus size={20} />
                    <span>{t('newGoal')}</span>
                </button>
            </div>

            {showForm && (
                <div className="mb-8">
                    <GoalForm onSuccess={handleSuccess} onCancel={() => setShowForm(false)} />
                </div>
            )}

            {loading ? (
                <div className="text-center py-12">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {goals.map((goal) => (
                        <GoalCard
                            key={goal.id}
                            goal={goal}
                            onUpdate={fetchGoals}
                            onDelete={handleDelete}
                        />
                    ))}
                    {goals.length === 0 && !showForm && (
                        <div className="col-span-full text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
                            <p className="text-gray-500">{t('noGoals')}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default GoalsPage;
