import React, { useRef, useEffect } from 'react';

const TimeColumn = ({ options, value, onChange, label }) => {
    // Select the current value and scroll into view on mount/change
    const containerRef = useRef(null);

    useEffect(() => {
        if (containerRef.current && value) {
            const selectedUrl = containerRef.current.querySelector(`[data-value="${value}"]`);
            if (selectedUrl) {
                // Determine scrolling position so the selected item is centered?
                // For simplicity, just scroll it into view or stick to top.
                // Or just highlighted state.
                selectedUrl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
        }
    }, [value]);
    // Note: 'isOpen' is not passed here, but purely value change is enough.

    return (
        <div className="flex-1 flex flex-col h-40 border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm relative group">
            <div className="text-center py-1 bg-gray-50 border-b border-gray-100 text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                {label}
            </div>
            <div
                ref={containerRef}
                className="overflow-y-auto flex-1 scrollbar-hide snap-y snap-mandatory py-2"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {options.map((opt) => (
                    <button
                        key={opt}
                        data-value={opt}
                        type="button"
                        onClick={() => onChange(opt)}
                        className={`w-full py-2 text-sm font-medium snap-start transition-colors ${value === opt
                            ? 'bg-indigo-50 text-indigo-600 font-bold'
                            : 'text-gray-600 hover:bg-gray-50'
                            }`}
                    >
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default function TimePicker({ value, onChange }) {
    // value is "HH:mm" or empty string
    const [hour, minute] = (value || ':').split(':');

    // Generate options
    const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
    const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

    const handleHourChange = (newHour) => {
        // If minute is not selected, default to '00'
        const currentMinute = minute || '00';
        onChange(`${newHour}:${currentMinute}`);
    };

    const handleMinuteChange = (newMinute) => {
        // If hour is not selected, default to '00' or maybe '12'? Let's keep '00' or prevent
        // Basically if no hour is picked, we might wait? 
        // Better UX: If user picks minute first, assume hour '00' or keep current.
        const currentHour = hour || '00';
        onChange(`${currentHour}:${newMinute}`);
    };

    return (
        <div className="flex gap-2 items-center">
            <TimeColumn
                label="Hora"
                options={hours}
                value={hour}
                onChange={handleHourChange}
            />
            <span className="text-xl font-bold text-gray-300 pb-4">:</span>
            <TimeColumn
                label="Minuto"
                options={minutes}
                value={minute}
                onChange={handleMinuteChange}
            />
        </div>
    );
}
