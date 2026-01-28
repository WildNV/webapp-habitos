import React, { useState } from 'react';
import { Check, Trash2, Edit2, Clock, Repeat, Activity } from 'lucide-react';
import apiClient from '../../api/apiClient';
import HabitForm from './HabitForm';

const HabitCard = ({ habit, onUpdate, onDelete }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLog = async () => {
        setLoading(true);
        try {
            await apiClient.post('/habit-logs', { habit_id: habit.id });
            onUpdate();
        } catch (error) {
            console.error('Error logging habit:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (window.confirm('¿Estás seguro de eliminar este hábito?')) {
            try {
                await apiClient.delete(`/habits/${habit.id}`);
                if (onDelete) onDelete(habit.id);
                else onUpdate();
            } catch (error) {
                console.error('Error deleting habit:', error);
            }
        }
    };

    if (isEditing) {
        return (
            <HabitForm
                initialData={habit}
                onSuccess={() => { setIsEditing(false); onUpdate(); }}
                onCancel={() => setIsEditing(false)}
            />
        );
    }

    // Calculate completion percentage for the current period
    const logsCount = parseInt(habit.logs_count || 0);
    const target = habit.target_per_period;
    const progress = Math.min((logsCount / target) * 100, 100);

    const getCategoryColor = (cat) => {
        switch (cat) {
            case 'good': return 'bg-green-100 text-green-800';
            case 'bad': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getAreaLabel = (area) => {
        const areas = {
            'health': 'Salud',
            'work': 'Trabajo',
            'study': 'Estudio',
            'leisure': 'Ocio',
            'social': 'Social',
            'finance': 'Finanzas',
            'productivity': 'Productividad',
            'sleep': 'Sueño',
            'general': 'General'
        };
        return areas[area] || area;
    };

    const getCategoryLabel = (cat) => {
        const cats = {
            'good': 'Positivo',
            'bad': 'Negativo',
            'neutral': 'Neutro'
        };
        return cats[cat] || cat;
    };

    const getTrackingIcon = (type) => {
        switch (type) {
            case 'duration': return <Clock size={14} />;
            case 'multiple': return <Repeat size={14} />;
            default: return <Activity size={14} />;
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-3">
                <div>
                    <div className="flex items-center space-x-2 mb-1 flex-wrap gap-y-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getCategoryColor(habit.category)}`}>
                            {getCategoryLabel(habit.category)}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {getAreaLabel(habit.area)}
                        </span>
                        <span className="text-xs font-bold text-gray-400 flex items-center gap-1">
                            {getTrackingIcon(habit.tracking_type)}
                            {habit.weight > 0 ? `+${habit.weight}` : habit.weight} pts
                        </span>
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg">{habit.name}</h3>
                    <p className="text-sm text-gray-500">{habit.frequency_type} • Meta: {habit.target_per_period}</p>
                </div>
                <div className="flex space-x-1">
                    <button
                        onClick={() => setIsEditing(true)}
                        className="p-1.5 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                    >
                        <Edit2 size={16} />
                    </button>
                    <button
                        onClick={handleDelete}
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>

            <p className="text-gray-600 text-sm mb-4 line-clamp-2">{habit.description}</p>

            {/* Progress Bar */}
            <div className="w-full bg-gray-100 rounded-full h-2.5 mb-4">
                <div
                    className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                ></div>
            </div>

            <div className="flex justify-between items-center">
                <div className="flex space-x-1">
                    {/* Mini History Dots */}
                    {habit.recent_history && habit.recent_history.map((isDone, i) => (
                        <div
                            key={i}
                            className={`w-2 h-2 rounded-full ${isDone ? 'bg-indigo-500' : 'bg-gray-200'}`}
                            title={isDone ? 'Completado' : 'Pendiente'}
                        ></div>
                    ))}
                </div>
                <button
                    onClick={handleLog}
                    disabled={loading}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${progress >= 100
                        ? 'bg-green-100 text-green-700 cursor-default'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                >
                    {progress >= 100 ? (
                        <>
                            <Check size={18} />
                            <span>Listo</span>
                        </>
                    ) : (
                        <>
                            <Check size={18} />
                            <span>Registrar</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default HabitCard;
