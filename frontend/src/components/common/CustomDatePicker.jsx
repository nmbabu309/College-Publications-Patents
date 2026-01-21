import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CustomDatePicker = ({ value, onChange, label, required, maxDate }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [viewDate, setViewDate] = useState(new Date()); // Current view in calendar
    const [viewMode, setViewMode] = useState('days'); // 'days', 'months', 'years'
    const containerRef = useRef(null);

    // Initialize viewDate from value prop
    useEffect(() => {
        if (value) {
            const date = new Date(value);
            if (!isNaN(date.getTime())) {
                setViewDate(date);
            }
        }
    }, [isOpen, value]); // Reset when opening or value changes

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Helper functions
    const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

    const formatDateDisplay = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return '';
        return date.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    const handleDateSelect = (day) => {
        const selectedDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
        // Correct for timezone offset to ensure YYYY-MM-DD matches local date selection
        const offset = selectedDate.getTimezoneOffset();
        const localDate = new Date(selectedDate.getTime() - (offset * 60 * 1000));
        onChange(localDate.toISOString().split('T')[0]);
        setIsOpen(false);
    };

    const changeMonth = (increment) => {
        const newDate = new Date(viewDate);
        newDate.setMonth(newDate.getMonth() + increment);
        setViewDate(newDate);
    };

    const changeYear = (year) => {
        const newDate = new Date(viewDate);
        newDate.setFullYear(year);
        setViewDate(newDate);
        setViewMode('months');
    };

    const selectMonth = (monthIndex) => {
        const newDate = new Date(viewDate);
        newDate.setMonth(monthIndex);
        setViewDate(newDate);
        setViewMode('days');
    };

    // Generators
    const generateDays = () => {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const daysInMonth = getDaysInMonth(year, month);
        const firstDay = getFirstDayOfMonth(year, month);

        const days = [];
        // Empty slots for previous month
        for (let i = 0; i < firstDay; i++) days.push(null);
        // Days
        for (let i = 1; i <= daysInMonth; i++) days.push(i);

        return days;
    };

    const YEARS_TO_SHOW = 120; // How far back to go
    const generateYears = () => {
        const currentYear = new Date().getFullYear();
        return Array.from({ length: YEARS_TO_SHOW }, (_, i) => currentYear - i);
    };

    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    return (
        <div className="relative" ref={containerRef}>
            <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <CalendarIcon size={16} className="text-green-500" />
                {label} {required && <span className="text-red-500">*</span>}
            </label>

            {/* Input Trigger */}
            <div
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    w-full px-4 py-3 rounded-xl border bg-white flex items-center justify-between cursor-pointer transition-all duration-200
                    ${isOpen ? 'border-indigo-500 ring-4 ring-indigo-500/10' : 'border-slate-200 hover:border-slate-300'}
                `}
            >
                <span className={value ? 'text-slate-900 font-medium' : 'text-slate-400'}>
                    {value ? formatDateDisplay(value) : 'Select a date'}
                </span>
                <div className="flex items-center gap-2">
                    {value && (
                        <div
                            onClick={(e) => { e.stopPropagation(); onChange(''); }}
                            className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-red-500 transition-colors"
                        >
                            <X size={16} />
                        </div>
                    )}
                    <CalendarIcon size={18} className="text-slate-400" />
                </div>
            </div>

            {/* Dropdown Calendar */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute z-50 mt-2 w-full sm:w-[320px] bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="bg-slate-50 p-4 border-b border-slate-100 flex items-center justify-between">
                            {viewMode === 'days' && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => changeMonth(-1)}
                                        className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-600 transition-all"
                                    >
                                        <ChevronLeft size={18} />
                                    </button>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setViewMode('months')}
                                            className="font-bold text-slate-800 hover:bg-white px-2 py-1 rounded-md transition-colors"
                                        >
                                            {months[viewDate.getMonth()]}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setViewMode('years')}
                                            className="font-bold text-slate-800 hover:bg-white px-2 py-1 rounded-md transition-colors"
                                        >
                                            {viewDate.getFullYear()}
                                        </button>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => changeMonth(1)}
                                        className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-600 transition-all"
                                    >
                                        <ChevronRight size={18} />
                                    </button>
                                </>
                            )}
                            {viewMode !== 'days' && (
                                <button
                                    type="button"
                                    onClick={() => setViewMode('days')}
                                    className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 px-2 py-1"
                                >
                                    <ChevronLeft size={14} /> Back to Calendar
                                </button>
                            )}
                        </div>

                        {/* Body */}
                        <div className="p-4">
                            {/* Days View */}
                            {viewMode === 'days' && (
                                <>
                                    <div className="grid grid-cols-7 mb-2">
                                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                                            <div key={d} className="text-center text-xs font-semibold text-slate-400 uppercase tracking-wide">
                                                {d}
                                            </div>
                                        ))}
                                    </div>
                                    <div className="grid grid-cols-7 gap-1">
                                        {generateDays().map((day, i) => {
                                            if (!day) return <div key={`empty-${i}`} />;

                                            const currentDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
                                            // Handle timezone for correct comparison string
                                            const offset = currentDate.getTimezoneOffset();
                                            const localDate = new Date(currentDate.getTime() - (offset * 60 * 1000));
                                            const dateStr = localDate.toISOString().split('T')[0];

                                            const isSelected = value === dateStr;
                                            const isToday = new Date().toDateString() === currentDate.toDateString();
                                            const isFuture = maxDate && new Date(dateStr) > new Date(maxDate);

                                            return (
                                                <button
                                                    key={day}
                                                    type="button"
                                                    disabled={isFuture}
                                                    onClick={() => !isFuture && handleDateSelect(day)}
                                                    className={`
                                                        h-9 w-9 rounded-full flex items-center justify-center text-sm font-medium transition-all
                                                        ${isSelected
                                                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                                                            : isFuture
                                                                ? 'text-slate-300 cursor-not-allowed'
                                                                : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-600'
                                                        }
                                                        ${isToday && !isSelected ? 'border border-indigo-200' : ''}
                                                    `}
                                                >
                                                    {day}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </>
                            )}

                            {/* Months View */}
                            {viewMode === 'months' && (
                                <div className="grid grid-cols-3 gap-3">
                                    {months.map((m, i) => (
                                        <button
                                            key={m}
                                            type="button"
                                            onClick={() => selectMonth(i)}
                                            className={`
                                                p-3 rounded-xl text-sm font-medium transition-all
                                                ${viewDate.getMonth() === i
                                                    ? 'bg-indigo-600 text-white shadow-md'
                                                    : 'bg-slate-50 text-slate-700 hover:bg-white hover:shadow-sm hover:text-indigo-600'
                                                }
                                            `}
                                        >
                                            {m.slice(0, 3)}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Years View */}
                            {viewMode === 'years' && (
                                <div className="grid grid-cols-4 gap-2 max-h-[260px] overflow-y-auto pr-2 custom-scrollbar">
                                    {generateYears().map(year => (
                                        <button
                                            key={year}
                                            type="button"
                                            onClick={() => changeYear(year)}
                                            className={`
                                                p-2 rounded-lg text-sm font-medium transition-all
                                                ${viewDate.getFullYear() === year
                                                    ? 'bg-indigo-600 text-white shadow-md'
                                                    : 'bg-slate-50 text-slate-700 hover:bg-white hover:shadow-sm hover:text-indigo-600'
                                                }
                                            `}
                                        >
                                            {year}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CustomDatePicker;
