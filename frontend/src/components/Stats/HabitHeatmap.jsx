import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import { useLanguage } from '../../context/LanguageContext';

const HabitHeatmap = () => {
    const [data, setData] = useState({});
    const { t } = useLanguage();

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await apiClient.get('/stats/history');
                // Transform array to object { date: count }
                const historyMap = {};
                response.data.forEach(item => {
                    // Ensure date is YYYY-MM-DD
                    const dateStr = new Date(item.date).toISOString().split('T')[0];
                    historyMap[dateStr] = parseInt(item.count);
                });
                setData(historyMap);
            } catch (error) {
                console.error('Error fetching history:', error);
            }
        };

        fetchHistory();
    }, []);

    // Generate last 365 days
    const generateCalendarData = () => {
        const today = new Date();
        const dates = [];
        for (let i = 364; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            dates.push(d.toISOString().split('T')[0]);
        }
        return dates;
    };

    const dates = generateCalendarData();

    const getColor = (count) => {
        if (!count) return 'bg-gray-100';
        if (count === 1) return 'bg-indigo-200';
        if (count === 2) return 'bg-indigo-400';
        if (count === 3) return 'bg-indigo-600';
        return 'bg-indigo-800';
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">{t('activityLog')}</h3>
            <div className="flex flex-wrap gap-1">
                {dates.map(date => (
                    <div
                        key={date}
                        title={`${date}: ${data[date] || 0} habits`}
                        className={`w-3 h-3 rounded-sm ${getColor(data[date])}`}
                    />
                ))}
            </div>
            <div className="flex items-center justify-end mt-4 space-x-2 text-xs text-gray-500">
                <span>Less</span>
                <div className="w-3 h-3 bg-gray-100 rounded-sm"></div>
                <div className="w-3 h-3 bg-indigo-200 rounded-sm"></div>
                <div className="w-3 h-3 bg-indigo-400 rounded-sm"></div>
                <div className="w-3 h-3 bg-indigo-600 rounded-sm"></div>
                <div className="w-3 h-3 bg-indigo-800 rounded-sm"></div>
                <span>More</span>
            </div>
        </div>
    );
};

export default HabitHeatmap;
