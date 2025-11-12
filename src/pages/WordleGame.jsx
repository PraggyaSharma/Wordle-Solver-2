import { useState, useEffect } from 'react';
import { possibleWords } from '../wordList';
import { createColourMap } from '../utils/wordleSolver';
import Grid from '../components/grid';
import Keyboard from '../components/keyboard';
import WordleLogo from '../components/WordleLogo';
import './WordleGame.css';

const WordleGame = () => {
    const [targetWord, setTargetWord] = useState('');
    const [grid, setGrid] = useState(() => 
        Array.from({ length: 6 }, () => 
            Array.from({ length: 5 }, () => ({ letter: '', color: 'gray' }))
        )
    );
    const [currentRow, setCurrentRow] = useState(0);
    const [currentCol, setCurrentCol] = useState(0);
    const [currentWord, setCurrentWord] = useState('');
    const [gameStatus, setGameStatus] = useState('playing'); // playing, won, lost
    const [message, setMessage] = useState('');
    const [shake, setShake] = useState(false);

    // Initialize game with random word
    useEffect(() => {
        const randomWord = possibleWords[Math.floor(Math.random() * possibleWords.length)];
        setTargetWord(randomWord.toLowerCase());
    }, []);

    const cloneGrid = (grid) => grid.map(row => row.map(cell => ({ ...cell })));

    const handleKeyPress = (key) => {
        if (gameStatus !== 'playing') return;

        if (key === 'Enter') {
            handleSubmit();
        } else if (key === 'Backspace') {
            handleDelete();
        } else if (key.length === 1 && /[a-z]/i.test(key)) {
            handleLetterInput(key.toLowerCase());
        }
    };

    const handleLetterInput = (letter) => {
        if (currentCol >= 5) return;

        setGrid(prevGrid => {
            const newGrid = cloneGrid(prevGrid);
            newGrid[currentRow][currentCol].letter = letter;
            return newGrid;
        });

        setCurrentWord(prev => prev + letter);
        setCurrentCol(prev => Math.min(prev + 1, 5));
    };

    const handleDelete = () => {
        if (currentCol === 0 && currentWord.length === 0) return;

        setGrid(prevGrid => {
            const newGrid = cloneGrid(prevGrid);
            const colToDelete = currentCol > 0 ? currentCol - 1 : 0;
            newGrid[currentRow][colToDelete].letter = '';
            return newGrid;
        });

        setCurrentWord(prev => prev.slice(0, -1));
        setCurrentCol(prev => Math.max(prev - 1, 0));
    };

    const handleSubmit = () => {
        if (currentWord.length !== 5) {
            setMessage('Not enough letters');
            setShake(true);
            setTimeout(() => setShake(false), 500);
            return;
        }

        if (!possibleWords.includes(currentWord)) {
            setMessage('Not in word list');
            setShake(true);
            setTimeout(() => setShake(false), 500);
            return;
        }

        // Calculate colors
        const colorMap = createColourMap(currentWord, targetWord);
        
        setGrid(prevGrid => {
            const newGrid = cloneGrid(prevGrid);
            for (let i = 0; i < 5; i++) {
                const colorValue = colorMap[i];
                newGrid[currentRow][i].color = 
                    colorValue === 2 ? 'green' : 
                    colorValue === 1 ? 'yellow' : 'gray';
            }
            return newGrid;
        });

        // Check win condition
        if (currentWord === targetWord) {
            setGameStatus('won');
            setMessage(`Amazing! You got it in ${currentRow + 1} ${currentRow === 0 ? 'guess' : 'guesses'}! 🎉`);
        } else if (currentRow === 5) {
            setGameStatus('lost');
            setMessage(`Game Over! The word was ${targetWord.toUpperCase()}`);
        } else {
            setCurrentRow(prev => prev + 1);
            setCurrentCol(0);
            setCurrentWord('');
            setMessage('');
        }
    };

    const handleReset = () => {
        const randomWord = possibleWords[Math.floor(Math.random() * possibleWords.length)];
        setTargetWord(randomWord.toLowerCase());
        setGrid(Array.from({ length: 6 }, () => 
            Array.from({ length: 5 }, () => ({ letter: '', color: 'gray' }))
        ));
        setCurrentRow(0);
        setCurrentCol(0);
        setCurrentWord('');
        setGameStatus('playing');
        setMessage('');
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.ctrlKey || e.metaKey) return; // Ignore shortcuts
            
            const key = e.key;
            if (key === 'Enter') {
                e.preventDefault();
                handleKeyPress('Enter');
            } else if (key === 'Backspace') {
                e.preventDefault();
                handleKeyPress('Backspace');
            } else if (key.length === 1 && /[a-z]/i.test(key)) {
                e.preventDefault();
                handleKeyPress(key.toLowerCase());
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentWord, currentRow, currentCol, gameStatus, targetWord]);

    return (
        <div className="wordle-game-container">
            <header className="wordle-header">
                <div className="wordle-title-with-logo">
                    <WordleLogo />
                    <h1>Play Wordle</h1>
                </div>
                <p className="wordle-subtitle">Guess the 5-letter word in 6 tries</p>
                <button className="wordle-reset-button" onClick={handleReset}>
                    New Game
                </button>
            </header>

            <div className="wordle-game-content">
                {message && (
                    <div className={`wordle-message ${gameStatus !== 'playing' ? 'final' : ''}`}>
                        {message}
                    </div>
                )}

                <div className={`wordle-grid-container ${shake ? 'shake' : ''}`}>
                    <Grid 
                        grid={grid} 
                        currentRow={currentRow}
                        currentCol={currentCol}
                        onCellClick={() => {}} // No cell clicking in play mode
                    />
                </div>

                <Keyboard 
                    onKeyPress={handleKeyPress} 
                    grid={grid}
                />
            </div>

            {gameStatus !== 'playing' && (
                <div className="wordle-game-over">
                    <button className="wordle-play-again" onClick={handleReset}>
                        Play Again
                    </button>
                </div>
            )}
        </div>
    );
};

export default WordleGame;

