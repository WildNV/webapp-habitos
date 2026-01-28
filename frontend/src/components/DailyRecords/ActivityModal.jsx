import React, { useState } from 'react';
import { X, Calendar, Clock, Repeat } from 'lucide-react';
import apiClient from '../../api/apiClient';
import TimePicker from './TimePicker';

export default function ActivityModal({ isOpen, onClose, onSuccess }) {
    const [form, setForm] = useState({
        name: '',
        description: '',
        isRepetitive: false,
        repetitiveType: 'daily', // daily, custom
        customDays: [],
        time: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const toggleDay = (day) => {
        setForm(prev => {
            const days = prev.customDays.includes(day)
                ? prev.customDays.filter(d => d !== day)
                : [...prev.customDays, day];
            return { ...prev, customDays: days };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Map simplified form to backend payload
            const payload = {
                name: form.name,
                description: form.description,
                // Default values for hidden fields
                category: 'neutral',
                area: 'general',
                weight: 1,
                tracking_type: 'single',
                // Logic for repetition
                frequency_type: form.isRepetitive
                    ? (form.repetitiveType === 'daily' ? 'daily' : 'weekly') // generic mapping
                    : 'none',
                target_per_period: 1,
                time: form.time
            };

            await apiClient.post('/activities', payload);
            if (onSuccess) onSuccess();
            onClose();
            // Reset form
            setForm({
                name: '',
                description: '',
                isRepetitive: false,
                repetitiveType: 'daily',
                customDays: [],
                time: ''
            });

        } catch (err) {
            console.error(err);
            setError('Error al guardar la actividad.');
        } finally {
            setLoading(false);
        }
    };

    const DAYS = [
        { key: 'Mon', label: 'L' },
        { key: 'Tue', label: 'M' },
        { key: 'Wed', label: 'X' },
        { key: 'Thu', label: 'J' },
        { key: 'Fri', label: 'V' },
        { key: 'Sat', label: 'S' },
        { key: 'Sun', label: 'D' },
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">

                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Nueva Actividad</h3>
                        <p className="text-sm text-gray-500">Define una nueva tarea o hábito</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {error && (
                        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-xl border border-red-100">
                            {error}
                        </div>
                    )}

                    {/* Name */}
                    <div className="space-y-1.5">
                        <label className="block text-sm font-semibold text-gray-700">Nombre de registro</label>
                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Ej. Leer libro, Correr, Meditar"
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all placeholder:text-gray-400"
                            required
                        />
                    </div>

                    {/* Description */}
                    <div className="space-y-1.5">
                        <label className="block text-sm font-semibold text-gray-700">Descripción</label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Detalles adicionales..."
                            rows="3"
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all resize-none placeholder:text-gray-400"
                        />
                    </div>

                    {/* Repetition Toggle */}
                    <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/30 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${form.isRepetitive ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-500'}`}>
                                    <Repeat size={18} />
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900">¿Es repetitivo?</p>
                                    <p className="text-xs text-gray-500">Programar esta actividad periódicamente</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="isRepetitive"
                                    checked={form.isRepetitive}
                                    onChange={handleChange}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                            </label>
                        </div>

                        {/* Repetition Options */}
                        {form.isRepetitive && (
                            <div className="pt-2 animate-in slide-in-from-top-2 duration-200 space-y-4 border-t border-gray-100 mt-2">

                                {/* Frequency Type */}
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, repetitiveType: 'daily' })}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all ${form.repetitiveType === 'daily'
                                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                                            : 'border-gray-200 hover:border-gray-300 text-gray-600'
                                            }`}
                                    >
                                        Todos los días
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, repetitiveType: 'custom' })}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all ${form.repetitiveType === 'custom'
                                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                                            : 'border-gray-200 hover:border-gray-300 text-gray-600'
                                            }`}
                                    >
                                        Días específicos
                                    </button>
                                </div>

                                {/* Custom Days Picker */}
                                {form.repetitiveType === 'custom' && (
                                    <div className="flex justify-between gap-1">
                                        {DAYS.map((day) => (
                                            <button
                                                key={day.key}
                                                type="button"
                                                onClick={() => toggleDay(day.key)}
                                                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${form.customDays.includes(day.key)
                                                    ? 'bg-indigo-600 text-white shadow-sm scale-110'
                                                    : 'bg-white border border-gray-200 text-gray-500 hover:border-gray-300'
                                                    }`}
                                            >
                                                {day.label}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Time Picker replacement */}
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider">Horario (Opcional)</label>
                                    <TimePicker
                                        value={form.time}
                                        onChange={(newTime) => setForm(prev => ({ ...prev, time: newTime }))}
                                    />
                                </div>

                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors text-sm"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50 text-sm"
                        >
                            {loading ? 'Guardando...' : 'Guardar Registro'}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}
