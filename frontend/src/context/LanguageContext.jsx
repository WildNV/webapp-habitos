import { createContext, useState, useContext } from 'react';

const LanguageContext = createContext();

const translations = {
    es: {
        // Sidebar
        dashboard: 'Panel',
        habits: 'Hábitos',
        goals: 'Objetivos',
        history: 'Historial',
        settings: 'Configuración',
        logout: 'Cerrar Sesión',

        // Dashboard
        welcome: '¡Bienvenido de nuevo!',
        dailyOverview: 'Aquí está tu resumen diario.',
        activeHabits: 'Hábitos Activos',
        pendingGoals: 'Objetivos Pendientes',
        completionRate: 'Tasa de Cumplimiento',
        yourHabits: 'Tus Hábitos',

        // Habits
        myHabits: 'Mis Hábitos',
        manageHabits: 'Gestiona y rastrea tus rutinas diarias',
        newHabit: 'Nuevo Hábito',
        noHabits: 'No se encontraron hábitos. ¡Empieza creando uno!',
        save: 'Guardar',
        cancel: 'Cancelar',
        name: 'Nombre',
        description: 'Descripción',
        frequency: 'Frecuencia',
        targetPerPeriod: 'Meta por periodo',
        daily: 'Diario',
        weekly: 'Semanal',

        // Goals
        myGoals: 'Mis Objetivos',
        setTargets: 'Establece metas y divídelas en tareas',
        newGoal: 'Nuevo Objetivo',
        noGoals: 'No se encontraron objetivos. ¡Establece una nueva meta!',
        title: 'Título',
        deadline: 'Fecha límite',
        progress: 'Progreso',
        addTask: 'Agregar Tarea',
        newTask: 'Nueva tarea...',

        // History/Stats
        historyInsights: 'Historial e Insights',
        trackProgress: 'Rastrea tu progreso e identifica áreas de mejora',
        habitsToReinforce: 'Hábitos a Reforzar',
        last7Days: 'últimos 7 días',
        activityLog: 'Registro de Actividad',
        comingSoon: 'Vista de calendario próximamente',

        // Settings
        userSettings: 'Configuración de Usuario',
        language: 'Idioma',
        changePassword: 'Cambiar Contraseña',
        currentPassword: 'Contraseña Actual',
        newPassword: 'Nueva Contraseña',
        confirmPassword: 'Confirmar Contraseña',
        updatePassword: 'Actualizar Contraseña',
        passwordUpdated: 'Contraseña actualizada exitosamente',

        // Auth
        signInTitle: 'Inicia sesión en tu cuenta',
        signUpTitle: 'Crea tu cuenta',
        signIn: 'Iniciar Sesión',
        signUp: 'Registrarse',
        dontHaveAccount: '¿No tienes cuenta? Regístrate',
        alreadyHaveAccount: '¿Ya tienes cuenta? Inicia sesión',
        fullName: 'Nombre Completo',
        email: 'Correo Electrónico',
        password: 'Contraseña',
    },
    en: {
        // Sidebar
        dashboard: 'Dashboard',
        habits: 'Habits',
        goals: 'Goals',
        history: 'History',
        settings: 'Settings',
        logout: 'Logout',

        // Dashboard
        welcome: 'Welcome back!',
        dailyOverview: "Here's your daily overview.",
        activeHabits: 'Active Habits',
        pendingGoals: 'Pending Goals',
        completionRate: 'Completion Rate',
        yourHabits: 'Your Habits',

        // Habits
        myHabits: 'My Habits',
        manageHabits: 'Manage and track your daily routines',
        newHabit: 'New Habit',
        noHabits: 'No habits found. Start by creating one!',
        save: 'Save',
        cancel: 'Cancel',
        name: 'Name',
        description: 'Description',
        frequency: 'Frequency',
        targetPerPeriod: 'Target per Period',
        daily: 'Daily',
        weekly: 'Weekly',

        // Goals
        myGoals: 'My Goals',
        setTargets: 'Set targets and break them down into tasks',
        newGoal: 'New Goal',
        noGoals: 'No goals found. Set a new goal!',
        title: 'Title',
        deadline: 'Deadline',
        progress: 'Progress',
        addTask: 'Add Task',
        newTask: 'New task...',

        // History/Stats
        historyInsights: 'History & Insights',
        trackProgress: 'Track your progress and identify areas for improvement',
        habitsToReinforce: 'Habits to Reinforce',
        last7Days: 'last 7 days',
        activityLog: 'Activity Log',
        comingSoon: 'Calendar View Coming Soon',

        // Settings
        userSettings: 'User Settings',
        language: 'Language',
        changePassword: 'Change Password',
        currentPassword: 'Current Password',
        newPassword: 'New Password',
        confirmPassword: 'Confirm Password',
        updatePassword: 'Update Password',
        passwordUpdated: 'Password updated successfully',

        // Auth
        signInTitle: 'Sign in to your account',
        signUpTitle: 'Create your account',
        signIn: 'Sign in',
        signUp: 'Sign up',
        dontHaveAccount: "Don't have an account? Sign up",
        alreadyHaveAccount: 'Already have an account? Sign in',
        fullName: 'Full Name',
        email: 'Email address',
        password: 'Password',
    }
};

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState('es'); // Default to Spanish

    const t = (key) => {
        return translations[language][key] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
