import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { possibleWords } from '../wordList';

export type TileState = 'empty' | 'tbd' | 'correct' | 'present' | 'absent';

export interface Tile {
  letter: string;
  state: TileState;
}

export interface GameState {
  // Board state
  board: Tile[][];
  currentRow: number;
  currentCol: number;
  
  // Game state
  solution: string;
  gameStatus: 'playing' | 'won' | 'lost';
  guesses: string[];
  isHardMode: boolean;
  isHighContrast: boolean;
  isDarkMode: boolean;
  
  // Keyboard state
  keyStates: Record<string, 'correct' | 'present' | 'absent' | null>;
  
  // Stats
  stats: {
    gamesPlayed: number;
    gamesWon: number;
    currentStreak: number;
    maxStreak: number;
    guessDistribution: number[];
  };
  
  // Daily game
  dailySeed: string;
  lastPlayedDate: string;
}

interface GameActions {
  // Board actions
  setLetter: (row: number, col: number, letter: string) => void;
  deleteLetter: () => void;
  submitGuess: () => void;
  resetGame: (hardMode?: boolean) => void;
  
  // Settings
  toggleHardMode: () => void;
  toggleHighContrast: () => void;
  toggleDarkMode: () => void;
  
  // Game logic
  initializeDailyGame: (seed: string) => void;
  initializeFreePlay: (solution?: string) => void;
  
  // Stats
  updateStats: (won: boolean, guessCount: number) => void;
}

const initialBoard: Tile[][] = Array.from({ length: 6 }, () =>
  Array.from({ length: 5 }, () => ({ letter: '', state: 'empty' }))
);

const initialStats = {
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  maxStreak: 0,
  guessDistribution: [0, 0, 0, 0, 0, 0],
};

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      // Initial state
      board: initialBoard,
      currentRow: 0,
      currentCol: 0,
      solution: '',
      gameStatus: 'playing',
      guesses: [],
      isHardMode: false,
      isHighContrast: false,
      isDarkMode: true,
      keyStates: {},
      stats: initialStats,
      dailySeed: '',
      lastPlayedDate: '',

      // Board actions
      setLetter: (row, col, letter) => {
        const { board, currentRow, currentCol } = get();
        if (row !== currentRow || col !== currentCol) return;
        if (col >= 5) return;
        
        const newBoard = board.map(r => [...r]);
        newBoard[row][col] = { letter: letter.toUpperCase(), state: 'tbd' };
        
        set({
          board: newBoard,
          currentCol: col < 4 ? col + 1 : col,
        });
      },

      deleteLetter: () => {
        const { board, currentRow, currentCol } = get();
        if (currentCol === 0) return;
        
        const newBoard = board.map(r => [...r]);
        const newCol = currentCol - 1;
        newBoard[currentRow][newCol] = { letter: '', state: 'empty' };
        
        set({
          board: newBoard,
          currentCol: newCol,
        });
      },

      submitGuess: () => {
        const { board, currentRow, solution, isHardMode, guesses } = get();
        const currentWord = board[currentRow].map(t => t.letter).join('');
        
        if (currentWord.length !== 5) return;
        if (!possibleWords.includes(currentWord.toLowerCase())) {
          // Trigger shake animation
          set({ gameStatus: 'playing' }); // Will be handled by component
          return { valid: false };
        }

        // Hard mode validation
        if (isHardMode && guesses.length > 0) {
          const prevGuess = guesses[guesses.length - 1];
          const prevStates = board[currentRow - 1] || [];
          
          // Check if all green/yellow letters are reused
          const requiredLetters = new Map<string, number>();
          prevStates.forEach((tile, idx) => {
            if (tile.state === 'correct' || tile.state === 'present') {
              const letter = tile.letter.toLowerCase();
              requiredLetters.set(letter, (requiredLetters.get(letter) || 0) + 1);
            }
          });
          
          const currentWordLower = currentWord.toLowerCase();
          for (const [letter, count] of requiredLetters) {
            const occurrences = (currentWordLower.match(new RegExp(letter, 'g')) || []).length;
            if (occurrences < count) {
              return { valid: false, hardModeError: true };
            }
          }
        }

        // Evaluate guess
        const newBoard = board.map(r => [...r]);
        const solutionLower = solution.toLowerCase();
        const guessLower = currentWord.toLowerCase();
        const solutionLetters = solutionLower.split('');
        const guessLetters = guessLower.split('');
        const newStates: TileState[] = ['tbd', 'tbd', 'tbd', 'tbd', 'tbd'];
        const used = new Array(5).fill(false);

        // First pass: mark correct (green)
        guessLetters.forEach((letter, idx) => {
          if (letter === solutionLetters[idx]) {
            newStates[idx] = 'correct';
            used[idx] = true;
          }
        });

        // Second pass: mark present (yellow)
        guessLetters.forEach((letter, idx) => {
          if (newStates[idx] === 'correct') return;
          
          const solutionIdx = solutionLetters.findIndex(
            (s, i) => s === letter && !used[i]
          );
          if (solutionIdx !== -1) {
            newStates[idx] = 'present';
            used[solutionIdx] = true;
          } else {
            newStates[idx] = 'absent';
          }
        });

        // Update board
        newBoard[currentRow] = newBoard[currentRow].map((tile, idx) => ({
          ...tile,
          state: newStates[idx],
        }));

        // Update keyboard states
        const newKeyStates = { ...get().keyStates };
        guessLetters.forEach((letter, idx) => {
          const upper = letter.toUpperCase();
          const currentState = newKeyStates[upper];
          const newState = newStates[idx];
          
          // Precedence: correct > present > absent
          if (newState === 'correct' || 
              (newState === 'present' && currentState !== 'correct') ||
              (newState === 'absent' && !currentState)) {
            newKeyStates[upper] = newState;
          }
        });

        const isWin = currentWord.toLowerCase() === solutionLower;
        const isLost = !isWin && currentRow === 5;
        const newGuesses = [...guesses, currentWord];

        set({
          board: newBoard,
          currentRow: isWin || isLost ? currentRow : currentRow + 1,
          currentCol: 0,
          guesses: newGuesses,
          keyStates: newKeyStates,
          gameStatus: isWin ? 'won' : isLost ? 'lost' : 'playing',
        });

        // Update stats if game ended
        if (isWin || isLost) {
          get().updateStats(isWin, newGuesses.length);
        }

        return { valid: true, isWin, isLost };
      },

      resetGame: (hardMode?: boolean) => {
        const isHard = hardMode !== undefined ? hardMode : get().isHardMode;
        set({
          board: initialBoard.map(r => r.map(() => ({ letter: '', state: 'empty' }))),
          currentRow: 0,
          currentCol: 0,
          gameStatus: 'playing',
          guesses: [],
          isHardMode: isHard,
        });
      },

      // Settings
      toggleHardMode: () => set({ isHardMode: !get().isHardMode }),
      toggleHighContrast: () => set({ isHighContrast: !get().isHighContrast }),
      toggleDarkMode: () => set({ isDarkMode: !get().isDarkMode }),

      // Game initialization
      initializeDailyGame: (seed: string) => {
        // Use seed to deterministically pick a word
        const seedNum = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const wordIndex = seedNum % possibleWords.length;
        const solution = possibleWords[wordIndex];
        
        const today = new Date().toISOString().split('T')[0];
        const { lastPlayedDate } = get();
        
        // Reset if new day
        if (lastPlayedDate !== today) {
          get().resetGame(true);
        }
        
        set({
          solution: solution.toUpperCase(),
          dailySeed: seed,
          lastPlayedDate: today,
          isHardMode: false,
        });
      },

      initializeFreePlay: (solution?: string) => {
        const sol = solution || possibleWords[Math.floor(Math.random() * possibleWords.length)];
        get().resetGame(false);
        set({
          solution: sol.toUpperCase(),
          dailySeed: '',
          isHardMode: false,
        });
      },

      // Stats
      updateStats: (won, guessCount) => {
        const { stats, lastPlayedDate } = get();
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        
        let newStreak = stats.currentStreak;
        if (won) {
          // Continue streak if played yesterday or today
          if (stats.lastPlayedDate === yesterday || stats.lastPlayedDate === today) {
            newStreak = stats.currentStreak + 1;
          } else {
            newStreak = 1;
          }
        } else {
          newStreak = 0;
        }

        set({
          stats: {
            gamesPlayed: stats.gamesPlayed + 1,
            gamesWon: won ? stats.gamesWon + 1 : stats.gamesWon,
            currentStreak: newStreak,
            maxStreak: Math.max(stats.maxStreak, newStreak),
            guessDistribution: won
              ? stats.guessDistribution.map((count, idx) =>
                  idx === guessCount - 1 ? count + 1 : count
                )
              : stats.guessDistribution,
          },
          lastPlayedDate: today,
        });
      },
    }),
    {
      name: 'wordle-game-storage',
      partialize: (state) => ({
        board: state.board,
        currentRow: state.currentRow,
        currentCol: state.currentCol,
        solution: state.solution,
        gameStatus: state.gameStatus,
        guesses: state.guesses,
        isHardMode: state.isHardMode,
        isHighContrast: state.isHighContrast,
        isDarkMode: state.isDarkMode,
        keyStates: state.keyStates,
        stats: state.stats,
        dailySeed: state.dailySeed,
        lastPlayedDate: state.lastPlayedDate,
      }),
    }
  )
);


