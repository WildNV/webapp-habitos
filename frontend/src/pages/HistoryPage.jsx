import React from 'react';
import HabitPriorityList from '../components/Stats/HabitPriorityList';
import HabitHeatmap from '../components/Stats/HabitHeatmap';
import { useLanguage } from '../context/LanguageContext';

const HistoryPage = () => {
    const { t } = useLanguage();

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">{t('historyInsights')}</h1>
                <p className="text-gray-500 mt-1">{t('trackProgress')}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Priority List */}
                <HabitPriorityList />

                {/* Heatmap */}
                <HabitHeatmap />
            </div>
        </div>
    );
};

export default HistoryPage;
