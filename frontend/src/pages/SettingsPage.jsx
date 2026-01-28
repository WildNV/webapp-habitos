import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import apiClient from '../api/apiClient';
import { User, Bell, Globe, Lock, Wrench } from 'lucide-react';

const SettingsPage = () => {
    const { language, setLanguage, t } = useLanguage();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [profile, setProfile] = useState({ name: '', email: '' });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await apiClient.get('/auth/me');
                setProfile({ name: res.data.name, email: res.data.email });
            } catch (err) {
                console.error(err);
            }
        };
        fetchProfile();
    }, []);

    const handleMaintenance = async () => {
        if (!window.confirm('Esto actualizará la estructura de la base de datos. ¿Continuar?')) return;
        try {
            setMessage('Iniciando mantenimiento...');
            await apiClient.post('/activities/maintenance/migrate-habits');
            setMessage('Base de datos actualizada correctamente. Los hábitos automáticos ahora funcionarán.');
            setTimeout(() => setMessage(''), 5000);
        } catch (err) {
            console.error(err);
            setError('Error al actualizar base de datos. Asegúrate de reiniciar el servidor backend.');
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        try {
            await apiClient.put('/auth/update-password', {
                currentPassword,
                newPassword
            });
            setMessage(t('passwordUpdated'));
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update password');
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">{t('settings')}</h1>
                <p className="text-gray-500 mt-1">{t('userSettings')}</p>
            </div>

            {/* Profile Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center space-x-2">
                    <User size={20} className="text-gray-500" />
                    <h3 className="font-bold text-gray-900">Profile</h3>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Name</label>
                        <input type="text" value={profile.name} disabled className="mt-1 block w-full rounded-md border-gray-300 bg-gray-50 border p-2" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input type="email" value={profile.email} disabled className="mt-1 block w-full rounded-md border-gray-300 bg-gray-50 border p-2" />
                    </div>
                    <p className="text-xs text-gray-400">Profile editing coming soon.</p>
                </div>
            </div>

            {/* Language Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center space-x-2">
                    <Globe size={20} className="text-gray-500" />
                    <h3 className="font-bold text-gray-900">{t('language')}</h3>
                </div>
                <div className="p-6">
                    <div className="flex space-x-4">
                        <button
                            onClick={() => setLanguage('es')}
                            className={`px-4 py-2 rounded-md ${language === 'es' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                        >
                            Español
                        </button>
                        <button
                            onClick={() => setLanguage('en')}
                            className={`px-4 py-2 rounded-md ${language === 'en' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                        >
                            English
                        </button>
                    </div>
                </div>
            </div>

            {/* Maintenance Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center space-x-2">
                    <Wrench size={20} className="text-gray-500" />
                    <h3 className="font-bold text-gray-900">Mantenimiento</h3>
                </div>
                <div className="p-6">
                    <p className="text-sm text-gray-600 mb-4">
                        Si experimentas problemas con la creación de hábitos o errores "Server Error", ejecuta esta reparación.
                        <strong> Requiere reiniciar el servidor backend antes de usar.</strong>
                    </p>
                    <button
                        onClick={handleMaintenance}
                        className="px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 shadow-sm"
                    >
                        Reparar/Actualizar Base de Datos
                    </button>
                </div>
            </div>

            {/* Password Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center space-x-2">
                    <Lock size={20} className="text-gray-500" />
                    <h3 className="font-bold text-gray-900">{t('changePassword')}</h3>
                </div>
                <div className="p-6">
                    {message && <div className="mb-4 text-green-600 bg-green-50 p-2 rounded">{message}</div>}
                    {error && <div className="mb-4 text-red-600 bg-red-50 p-2 rounded">{error}</div>}

                    <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">{t('currentPassword')}</label>
                            <input
                                type="password"
                                required
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">{t('newPassword')}</label>
                            <input
                                type="password"
                                required
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">{t('confirmPassword')}</label>
                            <input
                                type="password"
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                            />
                        </div>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                        >
                            {t('updatePassword')}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
