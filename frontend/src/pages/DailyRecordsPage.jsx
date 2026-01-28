import React, { useState, useEffect } from 'react';
import { Plus, ClipboardList } from 'lucide-react';
import apiClient from '../api/apiClient';
import ActivityModal from '../components/DailyRecords/ActivityModal';
import ActivityCard from '../components/DailyRecords/ActivityCard';

const DailyRecordsPage = () => {
    const [activities, setActivities] = useState([]);
    const [todayLogs, setTodayLogs] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [activitiesRes, logsRes] = await Promise.all([
                apiClient.get('/activities'),
                apiClient.get('/activities/today/logs')
            ]);
            setActivities(activitiesRes.data);
            setTodayLogs(logsRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleActivityCreated = () => {
        setShowForm(false);
        fetchData();
    };

    const handleLogSuccess = () => {
        fetchData();
    };

    const handleDelete = (id) => {
        setActivities(prev => prev.filter(a => a.id !== id));
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Registros Diarios</h1>
                    <p className="text-gray-500">Tu bitácora de actividades</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
                >
                    <Plus size={20} />
                    <span>Nueva Actividad</span>
                </button>
            </div>


            <ActivityModal
                isOpen={showForm}
                onClose={() => setShowForm(false)}
                onSuccess={handleActivityCreated}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Activities List */}
                <div className="lg:col-span-2 space-y-4">
                    <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                        <ClipboardList size={20} />
                        Mis Actividades
                    </h2>

                    {loading ? (
                        <p>Cargando...</p>
                    ) : activities.length === 0 ? (
                        <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                            <p className="text-gray-500">No tienes actividades definidas.</p>
                            <button onClick={() => setShowForm(true)} className="text-indigo-600 font-medium mt-2">
                                Crear la primera
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {activities.map(activity => {
                                const completedLog = todayLogs.find(log => log.activity_id === activity.id);
                                return (
                                    <ActivityCard
                                        key={activity.id}
                                        activity={activity}
                                        isCompleted={!!completedLog}
                                        completedLog={completedLog}
                                        onDelete={handleDelete}
                                        onLogSuccess={handleLogSuccess}
                                    />
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Right Column: Today's Logs */}
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-gray-800">Registros de Hoy</h2>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 min-h-[300px]">
                        {todayLogs.length === 0 ? (
                            <p className="text-gray-400 text-center py-10 text-sm">
                                Aún no has registrado nada hoy.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {todayLogs.map(log => (
                                    <div key={log.id} className="flex justify-between items-start border-b border-gray-50 pb-3 last:border-0">
                                        <div>
                                            <p className="font-medium text-gray-900">{log.activity_name}</p>
                                            <p className="text-xs text-gray-500">
                                                {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                            {log.note && <p className="text-xs text-gray-600 mt-1 italic">"{log.note}"</p>}
                                        </div>
                                        <div className="text-right">
                                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${log.category === 'good' ? 'bg-green-100 text-green-700' :
                                                log.category === 'bad' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                                                }`}>
                                                {log.weight * log.value > 0 ? '+' : ''}{log.weight * log.value} pts
                                            </span>
                                            <p className="text-xs text-gray-400 mt-1">
                                                Val: {log.value}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DailyRecordsPage;
