import { useEffect, useState } from 'react';
import useSolver from '../hooks/useSolver';
import { useTheme } from '../hooks/useTheme';
import Grid from './grid';
import Keyboard from './keyboard';
import Message from './Message';
import Suggestions from './Suggestions';
import ThemeToggle from './ThemeToggle';
import MenuButton from './MenuButton';
import Sidebar from './Sidebar';
import WordleLogo from './WordleLogo';
import './SolverModule.css';

const Solverwordle = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const {
    grid,
    currentRow,
    currentCol,
    message,
    suggestions,
    isLoading,
    handleKeyboardInput,
    handleEnter,
    handleDelete,
    handleCellClick,
    handleReset
  } = useSolver();

  const { theme, toggleTheme } = useTheme();

  const [showSaved, setShowSaved] = useState(false);

  // Show "saved" indicator briefly when state changes
  useEffect(() => {
    if (grid && currentRow !== undefined) {
      setShowSaved(true);
      const timer = setTimeout(() => setShowSaved(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [grid, currentRow, currentCol]);

  const handleKey = (key) => {
    if (key === 'Enter') handleEnter();
    else if (key === 'Backspace') handleDelete();
    else handleKeyboardInput(key);
  };

  return (
    <>
      <MenuButton onClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="container">
        <header className="header">
          <div className="header-top">
            <div className="title-with-logo">
              <WordleLogo />
              <h1>Wordle Solver</h1>
            </div>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        <p className="subtitle">Enter your guesses and click cells to mark colors</p>
        <div className="header-actions">
          {showSaved && (
            <span className="saved-indicator" aria-label="Progress saved">
              ✓ Saved
            </span>
          )}
          <button className="reset-button" onClick={handleReset} aria-label="Reset game">
            Reset
          </button>
        </div>
      </header>
      <div className="game">
        <div className="left-panel">
          <Grid 
            grid={grid} 
            currentRow={currentRow}
            currentCol={currentCol}
            onCellClick={handleCellClick}
          />
          <Keyboard onKeyPress={handleKey} grid={grid} />
        </div>
        <div className="right-panel">
          <Message text={message} />
          <Suggestions list={suggestions} isLoading={isLoading} />
        </div>
      </div>
    </div>
    </>
  );
};

export default Solverwordle;
