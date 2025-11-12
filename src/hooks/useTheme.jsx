import { useState, useEffect } from 'react';

const THEME_KEY = 'wordle-solver-theme';

export const useTheme = () => {
    const [theme, setTheme] = useState(() => {
        try {
            const savedTheme = localStorage.getItem(THEME_KEY);
            return savedTheme || 'dark';
        } catch (error) {
            console.error('Error loading theme:', error);
            return 'dark';
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(THEME_KEY, theme);
            document.documentElement.setAttribute('data-theme', theme);
        } catch (error) {
            console.error('Error saving theme:', error);
        }
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prevTheme => prevTheme === 'dark' ? 'light' : 'dark');
    };

    return { theme, toggleTheme };
};

