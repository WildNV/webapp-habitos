import { useState, useEffect } from "react";
import apiClient from "../../api/apiClient";
import { useLanguage } from "../../context/LanguageContext";

const DEFAULT_FORM = {
    name: "",
    description: "",
    frequency: "daily",
    target: 1,
    category: "neutral",
    area: "general",
    weight: 1,
    trackingType: "single",    // single | multiple | duration
    activityIds: [],
};

const AREAS = [
    { value: "general", label: "General" },
    { value: "health", label: "Salud" },
    { value: "study", label: "Estudio" },
    { value: "work", label: "Trabajo" },
    { value: "sleep", label: "Sueño" },
    { value: "productivity", label: "Productividad" },
    { value: "leisure", label: "Ocio" },
    { value: "finance", label: "Finanzas" },
    { value: "social", label: "Social" },
];

export default function HabitForm({ initialData = {}, onSuccess, onCancel }) {
    const [form, setForm] = useState({
        ...DEFAULT_FORM,
        ...initialData,
        frequency: initialData.frequency_type || DEFAULT_FORM.frequency,
        target: initialData.target_per_period || DEFAULT_FORM.target,
        weight: initialData.weight || DEFAULT_FORM.weight,
        trackingType: initialData.tracking_type || DEFAULT_FORM.trackingType,
        activityIds: initialData.activities ? initialData.activities.map(a => a.id) : []
    });
    const [loading, setLoading] = useState(false);
    const [activities, setActivities] = useState([]);
    const [error, setError] = useState("");
    const { t } = useLanguage();

    useEffect(() => {
        const fetchActivities = async () => {
            try {
                const res = await apiClient.get('/activities');
                setActivities(res.data);
            } catch (err) {
                console.error("Error fetching activities:", err);
            }
        };
        fetchActivities();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]:
                name === "target" || name === "weight"
                    ? Number(value)
                    : value,
        }));
    };

    const handleActivityToggle = (activityId) => {
        setForm(prev => {
            const currentIds = prev.activityIds || [];
            if (currentIds.includes(activityId)) {
                return { ...prev, activityIds: currentIds.filter(id => id !== activityId) };
            } else {
                return { ...prev, activityIds: [...currentIds, activityId] };
            }
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const payload = {
                name: form.name,
                description: form.description,
                frequency_type: form.frequency,
                target_per_period: form.target,
                category: form.category,       // good | bad | neutral
                area: form.area,               // salud, estudio, etc.
                weight: form.weight,           // score weight
                tracking_type: form.trackingType, // single | multiple | duration
                activityIds: form.activityIds
            };

            if (initialData.id) {
                await apiClient.put(`/habits/${initialData.id}`, payload);
            } else {
                await apiClient.post("/habits", payload);
            }

            if (onSuccess) onSuccess();
        } catch (err) {
            console.error(err);
            setError("No se pudo guardar el hábito. Revisa la consola.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl shadow-sm p-6 space-y-6"
        >
            <div>
                <h2 className="text-xl font-semibold text-slate-900">
                    {initialData.id ? 'Editar Hábito' : 'Nuevo Hábito'}
                </h2>
                <p className="text-sm text-slate-500">
                    Define la rutina y conéctala con tus Actividades Diarias.
                </p>
            </div>

            {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Nombre */}
            <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700">
                    Nombre
                </label>
                <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Ej. Rutina de Mañana"
                    required
                />
            </div>

            {/* Actividades Relacionadas */}
            <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                    Actividades Relacionadas (Base de la Pirámide)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-slate-200 rounded-xl p-3">
                    {activities.length === 0 ? (
                        <p className="text-xs text-slate-400 col-span-2">No hay actividades registradas. Ve a "Registros Diarios" para crear una.</p>
                    ) : (
                        activities.map(activity => (
                            <label key={activity.id} className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-1 rounded">
                                <input
                                    type="checkbox"
                                    checked={form.activityIds.includes(activity.id)}
                                    onChange={() => handleActivityToggle(activity.id)}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <span className="text-sm text-slate-700">{activity.name}</span>
                            </label>
                        ))
                    )}
                </div>
                <p className="text-xs text-slate-500">
                    Selecciona las actividades que componen este hábito. El progreso se calculará automáticamente cuando registres estas actividades.
                </p>
            </div>

            {/* Descripción */}
            <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700">
                    Descripción
                </label>
                <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    rows={3}
                    placeholder="Detalles del hábito..."
                />
            </div>

            {/* Frecuencia + Target */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-700">
                        Frecuencia
                    </label>
                    <select
                        name="frequency"
                        value={form.frequency}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option value="daily">Diario</option>
                        <option value="weekly">Semanal</option>
                        <option value="monthly">Mensual</option>
                        <option value="custom">Personalizado</option>
                    </select>
                </div>

                <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-700">
                        Meta por periodo (Días cumplidos)
                    </label>
                    <input
                        type="number"
                        name="target"
                        min={1}
                        value={form.target}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>
            </div>

            {/* Category, Area, Weight */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-700">
                        Categoría
                    </label>
                    <select
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option value="good">Bueno (positivo)</option>
                        <option value="neutral">Neutral</option>
                        <option value="bad">Malo (negativo)</option>
                    </select>
                </div>

                <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-700">
                        Área
                    </label>
                    <select
                        name="area"
                        value={form.area}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        {AREAS.map((a) => (
                            <option key={a.value} value={a.value}>
                                {a.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-700">
                        Peso (Puntaje)
                    </label>
                    <input
                        type="number"
                        name="weight"
                        value={form.weight}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Ej. 3"
                    />
                </div>
            </div>

            {/* Botones */}
            <div className="flex justify-end gap-3 pt-2">
                <button
                    type="button"
                    onClick={onCancel}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {loading ? "Guardando..." : "Guardar"}
                </button>
            </div>
        </form>
    );
}
