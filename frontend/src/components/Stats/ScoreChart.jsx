import React, { useEffect, useState } from 'react';
import apiClient from '../../api/apiClient';

const ScoreChart = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await apiClient.get('/stats/score-history?range=14');
                setHistory(res.data);
            } catch (error) {
                console.error('Error fetching score history:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    if (loading) return <div className="h-48 flex items-center justify-center bg-white rounded-xl">Cargando gráfico...</div>;
    if (history.length === 0) return <div className="h-48 flex items-center justify-center bg-white rounded-xl text-gray-500">No hay suficientes datos</div>;

    // Find min and max for scaling
    const scores = history.map(d => d.score);
    const maxScore = Math.max(...scores, 5); // Ensure at least 5 range
    const minScore = Math.min(...scores, 0);
    const range = maxScore - minScore;

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Historial de Puntaje (Últimos 14 días)</h3>
            <div className="h-48 flex items-end justify-between space-x-2">
                {history.map((day, index) => {
                    // Calculate height percentage relative to range
                    // Normalize score to 0-100% within the range
                    const heightPercent = range === 0 ? 50 : ((day.score - minScore) / range) * 80 + 10;
                    const isPositive = day.score >= 0;

                    return (
                        <div key={index} className="flex flex-col items-center flex-1 group relative">
                            <div
                                className={`w-full max-w-[20px] rounded-t-sm transition-all duration-500 ${isPositive ? 'bg-indigo-500' : 'bg-red-400'}`}
                                style={{ height: `${heightPercent}%` }}
                            ></div>
                            <span className="text-xs text-gray-400 mt-2 transform -rotate-45 origin-top-left text-[10px] whitespace-nowrap">
                                {new Date(day.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
                            </span>

                            {/* Tooltip */}
                            <div className="absolute bottom-full mb-2 hidden group-hover:block bg-gray-800 text-white text-xs px-2 py-1 rounded z-10 whitespace-nowrap">
                                {day.score} pts
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ScoreChart;
