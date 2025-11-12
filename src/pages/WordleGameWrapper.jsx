import { useState } from 'react';
import { useTheme } from '../hooks/useTheme';
import WordleGame from './WordleGame';
import MenuButton from '../components/MenuButton';
import Sidebar from '../components/Sidebar';
import ThemeToggle from '../components/ThemeToggle';
import WordleLogo from '../components/WordleLogo';

const WordleGameWrapper = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { theme, toggleTheme } = useTheme();

    return (
        <>
            <MenuButton onClick={() => setSidebarOpen(true)} />
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            
            <div style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 997 }}>
                <ThemeToggle theme={theme} onToggle={toggleTheme} />
            </div>
            
            <WordleGame />
        </>
    );
};

export default WordleGameWrapper;

