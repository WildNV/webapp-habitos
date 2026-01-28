import React, { useState } from 'react';
import { Trash2, Clock, Repeat, Activity, Plus, Check } from 'lucide-react';
import apiClient from '../../api/apiClient';
import LogModal from './LogModal';
import ConfirmModal from './ConfirmModal';

const ActivityCard = ({ activity, isCompleted, completedLog, onDelete, onLogSuccess }) => {
    const [showLogModal, setShowLogModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleDelete = () => {
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        try {
            await apiClient.delete(`/activities/${activity.id}`);
            onDelete(activity.id);
            setShowDeleteConfirm(false);
        } catch (error) {
            console.error('Error deleting activity:', error);
        }
    };

    const handleQuickLog = async () => {
        if (isCompleted) return; // Prevent double logging if simple toggle

        if (activity.tracking_type === 'single') {
            setLoading(true);
            try {
                await apiClient.post(`/activities/${activity.id}/logs`, { value: 1 });
                if (onLogSuccess) onLogSuccess();
            } catch (error) {
                console.error('Error logging:', error);
            } finally {
                setLoading(false);
            }
        } else {
            setShowLogModal(true);
        }
    };

    const handleModalLog = async (value, note) => {
        try {
            await apiClient.post(`/activities/${activity.id}/logs`, { value, note });
            if (onLogSuccess) onLogSuccess();
        } catch (error) {
            console.error('Error logging:', error);
        }
    };

    const getCategoryColor = (cat) => {
        switch (cat) {
            case 'good': return 'bg-green-100 text-green-800';
            case 'bad': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getTrackingIcon = (type) => {
        switch (type) {
            case 'duration': return <Clock size={14} />;
            case 'multiple': return <Repeat size={14} />;
            default: return <Activity size={14} />;
        }
    };

    return (
        <>
            <div className={`bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-all flex justify-between items-center ${isCompleted ? 'opacity-60 bg-gray-50' : ''}`}>
                <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getCategoryColor(activity.category)}`}>
                            {activity.category === 'good' ? 'Bueno' : activity.category === 'bad' ? 'Malo' : 'Neutro'}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {activity.area}
                        </span>
                        <span className="text-xs font-bold text-gray-400 flex items-center gap-1">
                            {getTrackingIcon(activity.tracking_type)}
                            {activity.weight > 0 ? `+${activity.weight}` : activity.weight} pts
                        </span>
                        {/* Scheduled Time */}
                        {activity.time && (
                            <span className="text-xs font-bold text-gray-500 flex items-center gap-1 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100" title="Horario programado">
                                <Clock size={12} />
                                {activity.time}
                            </span>
                        )}

                        {/* Completion Time */}
                        {isCompleted && completedLog && (
                            <span className="text-xs font-bold text-green-600 flex items-center gap-1 bg-green-50 px-2 py-0.5 rounded-full border border-green-100" title="Hora de registro">
                                <Check size={12} />
                                {new Date(completedLog.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        )}
                    </div>
                    <h3 className={`font-bold text-gray-900 ${isCompleted ? 'line-through text-gray-500' : ''}`}>{activity.name}</h3>
                    {activity.description && <p className="text-xs text-gray-500 truncate">{activity.description}</p>}
                </div>

                <div className="flex items-center space-x-2 ml-4">
                    <button
                        onClick={handleQuickLog}
                        disabled={loading || isCompleted}
                        className={`p-2 rounded-lg transition-all shadow-sm flex items-center justify-center ${isCompleted
                            ? 'bg-green-100 text-green-600 cursor-default'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105'
                            }`}
                        title={isCompleted ? "Completado" : "Registrar ahora"}
                    >
                        {loading ? (
                            <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                        ) : isCompleted ? (
                            <Check size={20} />
                        ) : (
                            <Plus size={20} />
                        )}
                    </button>
                    <button
                        onClick={handleDelete}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>

            {showLogModal && (
                <LogModal
                    activity={activity}
                    onClose={() => setShowLogModal(false)}
                    onLog={handleModalLog}
                />
            )}

            <ConfirmModal
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                onConfirm={confirmDelete}
                title="¿Eliminar actividad?"
                message={`Estás a punto de eliminar "${activity.name}". Esta acción no se puede deshacer.`}
                confirmText="Eliminar"
                cancelText="Cancelar"
                isDestructive={true}
            />
        </>
    );
};

export default ActivityCard;
