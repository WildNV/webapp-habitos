import React, { useState } from 'react';
import { Bell, Menu, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Header = ({ toggleSidebar }) => {
    const { user } = useAuth();
    const [showNotifications, setShowNotifications] = useState(false);

    // Mock notifications for now
    const notifications = [
        { id: 1, text: 'Remember to drink water!', time: '2h ago' },
        { id: 2, text: 'Goal "Read Books" deadline approaching.', time: '5h ago' },
    ];

    return (
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 sticky top-0 z-10">
            <div className="flex items-center">
                <button
                    onClick={toggleSidebar}
                    className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 md:hidden mr-4"
                >
                    <Menu size={24} />
                </button>
                <h2 className="text-xl font-semibold text-gray-800 md:hidden">HabitFlow</h2>
            </div>

            <div className="flex items-center space-x-4">
                {/* Notifications */}
                <div className="relative">
                    <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        className="p-2 rounded-full text-gray-500 hover:bg-gray-100 relative"
                    >
                        <Bell size={20} />
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                    </button>

                    {showNotifications && (
                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-100 py-2">
                            <div className="px-4 py-2 border-b border-gray-100">
                                <h3 className="font-semibold text-gray-900">Notifications</h3>
                            </div>
                            <div className="max-h-64 overflow-y-auto">
                                {notifications.map(notif => (
                                    <div key={notif.id} className="px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-0">
                                        <p className="text-sm text-gray-800">{notif.text}</p>
                                        <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* User Profile */}
                <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                        {user?.name?.charAt(0) || <User size={16} />}
                    </div>
                    <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.name}</span>
                </div>
            </div>
        </header>
    );
};

export default Header;
