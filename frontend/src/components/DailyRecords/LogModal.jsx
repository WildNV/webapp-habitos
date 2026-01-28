import React, { useState } from 'react';
import { X } from 'lucide-react';

const LogModal = ({ activity, onClose, onLog }) => {
    const [value, setValue] = useState(activity.tracking_type === 'duration' ? 30 : 1);
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        await onLog(value, note);
        setLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                <div className="flex justify-between items-center p-4 border-b border-gray-100">
                    <h3 className="font-bold text-lg text-gray-900">Registrar: {activity.name}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {activity.tracking_type === 'duration' ? (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Duración (minutos)</label>
                            <input
                                type="number"
                                min="1"
                                value={value}
                                onChange={(e) => setValue(Number(e.target.value))}
                                className="w-full rounded-xl border border-gray-200 px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            />
                        </div>
                    ) : activity.tracking_type === 'multiple' ? (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad / Valor</label>
                            <input
                                type="number"
                                min="1"
                                value={value}
                                onChange={(e) => setValue(Number(e.target.value))}
                                className="w-full rounded-xl border border-gray-200 px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            />
                        </div>
                    ) : null}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nota (opcional)</label>
                        <textarea
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            className="w-full rounded-xl border border-gray-200 px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            rows={3}
                            placeholder="¿Cómo te sentiste? Detalles..."
                        />
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-indigo-600 text-white rounded-xl py-3 font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-70"
                        >
                            {loading ? 'Guardando...' : 'Confirmar Registro'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LogModal;
