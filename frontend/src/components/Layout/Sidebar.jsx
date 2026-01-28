import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Target, Calendar, Settings, LogOut, ClipboardList } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const Sidebar = () => {
    const location = useLocation();
    const { logout } = useAuth();
    const { t } = useLanguage();

    const navItems = [
        { path: '/', label: t('dashboard'), icon: LayoutDashboard },
        { path: '/daily-records', label: 'Registros Diarios', icon: ClipboardList },
        { path: '/habits', label: t('habits'), icon: CheckSquare },
        { path: '/goals', label: t('goals'), icon: Target },
        { path: '/history', label: t('history'), icon: Calendar },
        { path: '/settings', label: t('settings'), icon: Settings },
    ];

    return (
        <div className="h-screen w-64 bg-white border-r border-gray-200 flex flex-col hidden md:flex">
            <div className="p-6">
                <h1 className="text-2xl font-bold text-indigo-600">HabitFlow</h1>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                ? 'bg-indigo-50 text-indigo-600'
                                : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            <Icon size={20} />
                            <span className="font-medium">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-gray-200">
                <button
                    onClick={logout}
                    className="flex items-center space-x-3 px-4 py-3 w-full text-left text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
                >
                    <LogOut size={20} />
                    <span className="font-medium">{t('logout')}</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
