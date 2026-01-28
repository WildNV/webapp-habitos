import { useState } from "react";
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

export default function ActivityForm({ initialData = {}, onSuccess, onCancel }) {
    const [form, setForm] = useState({
        ...DEFAULT_FORM,
        ...initialData,
        frequency: initialData.frequency_type || DEFAULT_FORM.frequency,
        target: initialData.target_per_period || DEFAULT_FORM.target,
        weight: initialData.weight || DEFAULT_FORM.weight,
        trackingType: initialData.tracking_type || DEFAULT_FORM.trackingType
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const { t } = useLanguage();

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
            };

            // Use /activities endpoint
            await apiClient.post("/activities", payload);

            if (onSuccess) onSuccess();
        } catch (err) {
            console.error(err);
            setError("No se pudo guardar la actividad. Revisa la consola.");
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
                    Nueva Actividad
                </h2>
                <p className="text-sm text-slate-500">
                    Define una actividad para tu bitácora diaria.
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
                    placeholder="Ej. Dormir, Comer chatarra, Leer"
                    required
                />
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
                    placeholder="Detalles opcionales..."
                />
            </div>

            {/* Tracking Type */}
            <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700">
                    Tipo de registro
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                    <button
                        type="button"
                        onClick={() =>
                            setForm((prev) => ({ ...prev, trackingType: "single" }))
                        }
                        className={`rounded-xl border px-3 py-2 text-left ${form.trackingType === "single"
                                ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                                : "border-slate-200 text-slate-700 hover:bg-slate-50"
                            }`}
                    >
                        <div className="font-medium">Una vez al día</div>
                        <div className="text-xs text-slate-500">
                            Ej. “Hacer ejercicio”
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            setForm((prev) => ({ ...prev, trackingType: "multiple" }))
                        }
                        className={`rounded-xl border px-3 py-2 text-left ${form.trackingType === "multiple"
                                ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                                : "border-slate-200 text-slate-700 hover:bg-slate-50"
                            }`}
                    >
                        <div className="font-medium">Varias veces</div>
                        <div className="text-xs text-slate-500">
                            Ej. “Tomar agua”
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            setForm((prev) => ({ ...prev, trackingType: "duration" }))
                        }
                        className={`rounded-xl border px-3 py-2 text-left ${form.trackingType === "duration"
                                ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                                : "border-slate-200 text-slate-700 hover:bg-slate-50"
                            }`}
                    >
                        <div className="font-medium">Por duración</div>
                        <div className="text-xs text-slate-500">
                            Ej. “Dormir”, “Estudiar”
                        </div>
                    </button>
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
                        placeholder="Ej. 3, -2"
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
