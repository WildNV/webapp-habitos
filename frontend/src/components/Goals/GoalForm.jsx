import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import { useLanguage } from '../../context/LanguageContext';

const GoalForm = ({ onSuccess, onCancel, initialData = null }) => {
    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [deadline, setDeadline] = useState(initialData?.deadline ? initialData.deadline.split('T')[0] : '');
    const [habitIds, setHabitIds] = useState(initialData?.habits ? initialData.habits.map(h => h.id) : []);
    const [habits, setHabits] = useState([]);
    const { t } = useLanguage();

    useEffect(() => {
        const fetchHabits = async () => {
            try {
                const res = await apiClient.get('/habits');
                setHabits(res.data);
            } catch (err) {
                console.error("Error fetching habits:", err);
            }
        };
        fetchHabits();
    }, []);

    const handleHabitToggle = (habitId) => {
        setHabitIds(prev => {
            if (prev.includes(habitId)) {
                return prev.filter(id => id !== habitId);
            } else {
                return [...prev, habitId];
            }
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const goalData = {
                title,
                description,
                deadline: deadline || null,
                habitIds: habitIds
            };

            if (initialData) {
                await apiClient.put(`/goals/${initialData.id}`, goalData);
            } else {
                await apiClient.post('/goals', goalData);
            }
            onSuccess();
        } catch (error) {
            console.error('Error saving goal:', error);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-lg shadow-md">
            <div>
                <h2 className="text-xl font-semibold text-slate-900 mb-2">
                    {initialData ? 'Editar Objetivo' : 'Nuevo Objetivo'}
                </h2>
                <p className="text-sm text-slate-500 mb-4">
                    Define una meta a largo plazo y conéctala con tus Hábitos.
                </p>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700">{t('title')}</label>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                />
            </div>

            {/* Hábitos Relacionados */}
            <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                    Hábitos Relacionados (Nivel Medio)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-slate-200 rounded-xl p-3">
                    {habits.length === 0 ? (
                        <p className="text-xs text-slate-400 col-span-2">No hay hábitos registrados.</p>
                    ) : (
                        habits.map(habit => (
                            <label key={habit.id} className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-1 rounded">
                                <input
                                    type="checkbox"
                                    checked={habitIds.includes(habit.id)}
                                    onChange={() => handleHabitToggle(habit.id)}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <span className="text-sm text-slate-700">{habit.name}</span>
                            </label>
                        ))
                    )}
                </div>
                <p className="text-xs text-slate-500">
                    Selecciona los hábitos que te ayudarán a alcanzar este objetivo.
                </p>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700">{t('description')}</label>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">{t('deadline')}</label>
                <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                />
            </div>
            <div className="flex justify-end space-x-3">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                    {t('cancel')}
                </button>
                <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md"
                >
                    {t('save')}
                </button>
            </div>
        </form>
    );
};

export default GoalForm;
