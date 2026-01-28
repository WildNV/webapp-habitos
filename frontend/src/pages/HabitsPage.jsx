import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import HabitCard from '../components/Habits/HabitCard';
import HabitForm from '../components/Habits/HabitForm';
import { Plus } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const HabitsPage = () => {
    const [habits, setHabits] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();

    const fetchHabits = async () => {
        try {
            const response = await apiClient.get('/habits');
            setHabits(response.data);
        } catch (error) {
            console.error('Error fetching habits:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHabits();
    }, []);

    const handleSuccess = () => {
        setShowForm(false);
        fetchHabits();
    };

    const handleDelete = (id) => {
        setHabits(habits.filter(h => h.id !== id));
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{t('myHabits')}</h1>
                    <p className="text-gray-500 mt-1">{t('manageHabits')}</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    <Plus size={20} />
                    <span>{t('newHabit')}</span>
                </button>
            </div>

            {showForm && (
                <div className="mb-8">
                    <HabitForm onSuccess={handleSuccess} onCancel={() => setShowForm(false)} />
                </div>
            )}

            {loading ? (
                <div className="text-center py-12">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {habits.map((habit) => (
                        <HabitCard
                            key={habit.id}
                            habit={habit}
                            onUpdate={fetchHabits}
                            onDelete={handleDelete}
                        />
                    ))}
                    {habits.length === 0 && !showForm && (
                        <div className="col-span-full text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
                            <p className="text-gray-500">{t('noHabits')}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default HabitsPage;
