import { useState, useEffect, useCallback } from "react";
import { possibleWords, firstSuggestionList } from '../wordList';
import {
    extractConstraints,
    filterWords,
    getBestGuesses,
    getOptimalFirstWords
} from '../utils/wordleSolver';

const initialGrid = () => Array.from({ length: 6 }, () => Array.from({ length: 5 }, () => ({ letter: '', color: 'gray' })));

const STORAGE_KEY = 'wordle-solver-state';

// Load state from localStorage
const loadState = () => {
    try {
        const savedState = localStorage.getItem(STORAGE_KEY);
        if (savedState) {
            const parsed = JSON.parse(savedState);
            // Validate the loaded state
            if (parsed && parsed.grid && Array.isArray(parsed.grid)) {
                return {
                    grid: parsed.grid,
                    currentRow: parsed.currentRow ?? 0,
                    currentCol: parsed.currentCol ?? 0,
                    currentWord: parsed.currentWord ?? '',
                    suggestions: parsed.suggestions ?? [],
                    reducedWordList: parsed.reducedWordList ?? [...possibleWords],
                };
            }
        }
    } catch (error) {
        console.error('Error loading state from localStorage:', error);
    }
    return null;
};

// Save state to localStorage
const saveState = (state) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
        console.error('Error saving state to localStorage:', error);
    }
};

// Clear state from localStorage
const clearState = () => {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error('Error clearing state from localStorage:', error);
    }
};

// Old extractConstraints function - replaced by imported version
const extractConstraintsOld = (grid, currentRow) => {
    const constraints = {
        green: new Array(5).fill(null), // Position-specific green letters
        yellow: [], // Letters that are in word but wrong position: [{letter, positions}]
        gray: new Set(), // Letters not in word
        mustContain: new Set(), // Letters that must be in word (from yellow/green)
        minCount: {}, // Minimum count of each letter
    };

    for (let row = 0; row < currentRow; row++) {
        const rowData = grid[row];
        const guess = rowData.map(cell => cell.letter).join('');
        if (guess.length !== 5) continue;

        const letterCounts = {};
        const rowGreen = new Array(5).fill(null);
        const rowYellow = [];
        const rowGray = new Set();

        // First pass: collect all colors for this row
        for (let i = 0; i < 5; i++) {
            const cell = rowData[i];
            const letter = cell.letter.toLowerCase();
            if (!letter) continue;

            if (cell.color === 'green') {
                rowGreen[i] = letter;
                constraints.mustContain.add(letter);
                letterCounts[letter] = (letterCounts[letter] || 0) + 1;
            } else if (cell.color === 'yellow') {
                rowYellow.push({ letter, position: i });
                constraints.mustContain.add(letter);
                letterCounts[letter] = (letterCounts[letter] || 0) + 1;
            } else if (cell.color === 'gray') {
                letterCounts[letter] = (letterCounts[letter] || 0) + 1;
            }
        }

        // Process green letters - use most recent (later rows override earlier ones)
        for (let i = 0; i < 5; i++) {
            if (rowGreen[i] !== null) {
                constraints.green[i] = rowGreen[i];
            }
        }

        // Process yellow letters (wrong position)
        constraints.yellow.push(...rowYellow);

        // Process gray letters (not in word) - but only if not already green/yellow in this row
        for (let i = 0; i < 5; i++) {
            const cell = rowData[i];
            const letter = cell.letter.toLowerCase();
            if (cell.color === 'gray') {
                // Check if this letter appears as green or yellow elsewhere in the same guess
                let isInWord = false;
                for (let j = 0; j < 5; j++) {
                    if (i !== j && rowData[j].letter.toLowerCase() === letter) {
                        if (rowData[j].color === 'green' || rowData[j].color === 'yellow') {
                            isInWord = true;
                            break;
                        }
                    }
                }
                if (!isInWord) {
                    constraints.gray.add(letter);
                }
            }
        }

        // Update minimum counts for letters that appear multiple times
        for (const [letter, count] of Object.entries(letterCounts)) {
            if (constraints.mustContain.has(letter)) {
                constraints.minCount[letter] = Math.max(
                    constraints.minCount[letter] || 0,
                    count
                );
            }
        }
    }

    return constraints;
};

// Old filterWords function - replaced by imported version
const filterWordsOld = (wordList, constraints) => {
    return wordList.filter(word => {
        const wordArr = word.toLowerCase().split('');

        // Check green letters (exact position)
        for (let i = 0; i < 5; i++) {
            if (constraints.green[i] !== null && wordArr[i] !== constraints.green[i]) {
                return false;
            }
        }

        // Check gray letters (not in word)
        for (const grayLetter of constraints.gray) {
            if (wordArr.includes(grayLetter)) {
                // But allow if it's a required letter (from yellow/green)
                if (!constraints.mustContain.has(grayLetter)) {
                    return false;
                }
            }
        }

        // Check yellow letters (in word but wrong position)
        for (const { letter, position } of constraints.yellow) {
            if (!wordArr.includes(letter)) {
                return false;
            }
            if (wordArr[position] === letter) {
                return false; // Can't be in this position
            }
        }

        // Check must contain letters
        for (const letter of constraints.mustContain) {
            if (!wordArr.includes(letter)) {
                return false;
            }
        }

        // Check minimum counts
        for (const [letter, minCount] of Object.entries(constraints.minCount)) {
            const count = wordArr.filter(ch => ch === letter).length;
            if (count < minCount) {
                return false;
            }
        }

        return true;
    });
};

// Old calculatePositionFrequencies function - replaced by imported version
const calculatePositionFrequenciesOld = (wordList) => {
    const positionFreq = Array.from({ length: 5 }, () => ({}));
    const overallFreq = {};

    for (const word of wordList) {
        const wordArr = word.toLowerCase().split('');
        const seen = new Set();
        
        for (let i = 0; i < 5; i++) {
            const letter = wordArr[i];
            positionFreq[i][letter] = (positionFreq[i][letter] || 0) + 1;
            
            if (!seen.has(letter)) {
                overallFreq[letter] = (overallFreq[letter] || 0) + 1;
                seen.add(letter);
            }
        }
    }

    return { positionFreq, overallFreq };
};

// Old calculateEntropy function - replaced by imported version
const calculateEntropyOld = (guess, possibleWords) => {
    if (possibleWords.length === 0) return 0;
    if (possibleWords.length === 1) return 0;

    const patternCounts = {};
    
    for (const word of possibleWords) {
        const pattern = createColourMap(guess, word).join('');
        patternCounts[pattern] = (patternCounts[pattern] || 0) + 1;
    }

    let entropy = 0;
    const total = possibleWords.length;

    for (const count of Object.values(patternCounts)) {
        const probability = count / total;
        if (probability > 0) {
            entropy -= probability * Math.log2(probability);
        }
    }

    return entropy;
};

// Old calculateWordScore function - replaced by imported version
const calculateWordScoreOld = (word, wordList, allWords) => {
    const { positionFreq, overallFreq } = calculatePositionFrequencies(wordList);
    
    let score = 0;
    const seen = new Set();
    const wordArr = word.toLowerCase().split('');

    // Position-specific frequency (higher weight for correct positions)
    for (let i = 0; i < 5; i++) {
        const letter = wordArr[i];
        const posFreq = positionFreq[i][letter] || 0;
        score += posFreq * 2; // Higher weight for position-specific
    }

    // Overall letter frequency (unique letters only)
    for (let i = 0; i < 5; i++) {
        const letter = wordArr[i];
        if (!seen.has(letter)) {
            score += overallFreq[letter] || 0;
            seen.add(letter);
        }
    }

    // Bonus for words in the possible word list (more likely to be the answer)
    if (allWords.includes(word)) {
        score *= 1.2;
    }

    // Penalty for duplicate letters (less information)
    const uniqueLetters = new Set(wordArr).size;
    score *= (0.8 + uniqueLetters * 0.04); // 0.8-1.0 multiplier based on uniqueness

    return score;
};

// Old calculateSuggestions function - replaced by imported version
const calculateSuggestionsOld = (reducedWordList, allWords) => {
    if (reducedWordList.length === 0) return [];

    // If this is the first guess or very few words left, use frequency-based scoring
    if (reducedWordList.length <= 2) {
        return reducedWordList.slice(0, 10);
    }

    // For early guesses, prefer entropy; for later guesses, prefer frequency
    const useEntropy = reducedWordList.length > 10;
    
    const candidates = useEntropy 
        ? [...reducedWordList, ...allWords.slice(0, 100)] // Consider more words for entropy
        : reducedWordList;

    const scoredWords = [];

    for (const word of candidates) {
        if (word.length !== 5) continue;

        let score;
        if (useEntropy) {
            // Use entropy for information gain
            const entropy = calculateEntropy(word, reducedWordList);
            const freqScore = calculateWordScore(word, reducedWordList, allWords);
            score = entropy * 10 + freqScore * 0.1; // Entropy is primary
        } else {
            // Use frequency for final guesses
            score = calculateWordScore(word, reducedWordList, allWords);
        }

        scoredWords.push([word, score]);
    }

    // Sort by score and return top 10
    scoredWords.sort((a, b) => b[1] - a[1]);
    
    // Prefer words from reducedWordList if scores are close
    const topWords = scoredWords.slice(0, 20);
    const finalSuggestions = [];
    const seen = new Set();

    // First, add words from reducedWordList
    for (const [word, score] of topWords) {
        if (reducedWordList.includes(word) && !seen.has(word)) {
            finalSuggestions.push(word);
            seen.add(word);
            if (finalSuggestions.length >= 10) break;
        }
    }

    // Then add other high-scoring words
    for (const [word, score] of topWords) {
        if (!seen.has(word)) {
            finalSuggestions.push(word);
            seen.add(word);
            if (finalSuggestions.length >= 10) break;
        }
    }

    return finalSuggestions.slice(0, 10);
};

// All helper functions moved to wordleSolver.js utility file

export default function useSolver(){
    // Initialize state from localStorage or defaults
    const savedState = loadState();
    const initialGridState = savedState?.grid ?? initialGrid();
    const initialRow = savedState?.currentRow ?? 0;
    const initialCol = savedState?.currentCol ?? 0;
    
    // Reconstruct currentWord from grid if loading from storage
    const reconstructCurrentWord = (grid, row) => {
        if (!grid || !grid[row]) return '';
        return grid[row].map(cell => cell.letter).join('');
    };
    
    const [grid, setGrid] = useState(initialGridState);
    const [currentRow, setCurrentRow] = useState(initialRow);
    const [currentCol, setCurrentCol] = useState(initialCol);
    const [currentWord, setCurrentWord] = useState(
        savedState?.currentWord ?? reconstructCurrentWord(initialGridState, initialRow)
    );
    const [message, setMessage] = useState('');
    const [suggestions, setSuggestions] = useState(savedState?.suggestions ?? []);
    const [reducedWordList, setReducedWordList] = useState(savedState?.reducedWordList ?? [...possibleWords]);
    const [isLoading, setIsLoading] = useState(false);

    // Provide initial suggestions if no guesses have been made
    useEffect(() => {
        if (currentRow === 0 && suggestions.length === 0 && !savedState) {
            // Use optimal first words from advanced algorithm
            const optimalWords = getOptimalFirstWords();
            
            // Fallback to precomputed list if available
            if (firstSuggestionList && firstSuggestionList.length > 0) {
                const precomputedWords = firstSuggestionList
                    .slice(0, 10)
                    .map(([word]) => word);
                
                // Merge both lists, preferring optimal words
                const mergedSet = new Set([...optimalWords, ...precomputedWords]);
                setSuggestions([...mergedSet].slice(0, 10));
            } else {
                setSuggestions(optimalWords);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const cloneGrid = (grid) => grid.map(row => row.map(cell => ({ ...cell })));

    const handleKeyboardInput = useCallback((letter) => {
        if (currentRow >= 6) return;
        
        setGrid(prevGrid => {
            const newGrid = cloneGrid(prevGrid);
            
            // Find the first empty cell in the current row
            let targetCol = -1;
            for (let i = 0; i < 5; i++) {
                if (!newGrid[currentRow][i].letter) {
                    targetCol = i;
                    break;
                }
            }
            
            // If row is full, don't add more letters
            if (targetCol === -1) return prevGrid;
            
            const cell = newGrid[currentRow][targetCol];
            cell.letter = letter;
            // Only set to gray if color is not already set (preserve green/yellow)
            if (!cell.color) {
                cell.color = 'gray';
            }
            
            return newGrid;
        });
        
        setCurrentWord(prev => {
            if (prev.length >= 5) return prev;
            return prev + letter;
        });
        
        setCurrentCol(prev => {
            if (prev < 4) return prev + 1;
            return prev;
        });
    }, [currentRow, currentCol]);

    const handleEnter = useCallback(() => {
        setGrid(prevGrid => {
            const currentRowData = prevGrid[currentRow];
            const currentWordValue = currentRowData.map(cell => cell.letter).join('');
            
            if (currentWordValue.length !== 5) {
                setMessage("Fill full Word before Enter");
                return prevGrid;
            }

            setIsLoading(true);
            setMessage("Generating Suggestions...");

            setReducedWordList(prevList => {
                // Filter words based on all constraints from all previous guesses (including current)
                const constraints = extractConstraints(prevGrid, currentRow + 1);
                const newReducedList = filterWords(prevList, constraints);

                // Calculate suggestions using advanced algorithm (entropy + minimax)
                const suggestions = getBestGuesses(newReducedList, [...possibleWords], 10);

                setSuggestions(suggestions);
                setIsLoading(false);
                
                if (newReducedList.length === 0) {
                    setMessage("No words match these constraints!");
                } else if (newReducedList.length === 1) {
                    setMessage(`Found it: ${newReducedList[0].toUpperCase()}`);
                } else {
                    setMessage(`${newReducedList.length} possible word${newReducedList.length > 1 ? 's' : ''}`);
                }

                return newReducedList;
            });

            // Move to next row and reset, but allow user to click on any cell
            const nextRow = currentRow + 1;
            setCurrentRow(nextRow);
            setCurrentCol(0); // Set to 0, but user can click to change position
            setCurrentWord("");

            return prevGrid;
        });
    }, [currentRow]);

    const handleDelete = useCallback(() => {
        if (currentRow >= 6) return;
        setGrid(prevGrid => {
            const newGrid = cloneGrid(prevGrid);
            
            // If current cell has a letter, delete it
            if (newGrid[currentRow][currentCol]?.letter) {
                newGrid[currentRow][currentCol].letter = '';
                setCurrentWord(prev => prev.slice(0, -1));
                // Don't move cursor if we're at position 0
                if (currentCol > 0) {
                    setCurrentCol(currentCol - 1);
                }
            }
            // Otherwise, delete the previous cell if we're not at the start
            else if (currentCol > 0) {
                const col = currentCol - 1;
                newGrid[currentRow][col].letter = '';
                setCurrentCol(col);
                setCurrentWord(prev => prev.slice(0, -1));
            }
            
            return newGrid;
        });
    }, [currentRow, currentCol]);

    const handleCellClick = useCallback((row, col) => {
        if (row >= 6 || col >= 5) return;
        setGrid(prevGrid => {
            const newGrid = cloneGrid(prevGrid);
            const cell = newGrid[row][col];
            
            // If cell has a letter, cycle through colors (gray -> yellow -> green -> gray)
            // Colors will persist - they are saved in the grid state and localStorage
            if (cell.letter) {
                const currentColor = cell.color || 'gray';
                const nextColor = currentColor === 'gray' ? 'yellow' : currentColor === 'yellow' ? 'green' : 'gray';
                cell.color = nextColor;
                // Explicitly return newGrid to ensure state update
                return newGrid;
            }
            
            // If cell is empty and it's in the current row, set cursor position
            if (row === currentRow && !cell.letter) {
                setCurrentCol(col);
                return prevGrid;
            }
            
            return prevGrid;
        });
    }, [currentRow]);

    const handleReset = () => {
        setGrid(initialGrid());
        setCurrentRow(0);
        setCurrentCol(0);
        setCurrentWord('');
        setMessage('');
        setSuggestions([]);
        setReducedWordList([...possibleWords]);
        clearState();
    };

    // Save state to localStorage whenever it changes
    useEffect(() => {
        const stateToSave = {
            grid,
            currentRow,
            currentCol,
            currentWord,
            suggestions,
            reducedWordList,
        };
        saveState(stateToSave);
    }, [grid, currentRow, currentCol, currentWord, suggestions, reducedWordList]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            const key = e.key.toLowerCase();
            if (key.length === 1 && key >= 'a' && key <= 'z') {
                handleKeyboardInput(key);
            } else if (key === 'backspace') {
                handleDelete();
            } else if (key === 'enter') {
                handleEnter();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyboardInput, handleDelete, handleEnter]);

    return {
        grid, 
        currentCol,
        currentRow,
        message,
        suggestions,
        isLoading,
        handleKeyboardInput,
        handleEnter,
        handleDelete,
        handleCellClick,
        handleReset,
    };

}