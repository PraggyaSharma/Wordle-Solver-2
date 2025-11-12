// Advanced Wordle Solver Algorithm
// Based on information theory and minimax strategies used by top solvers

/**
 * Create a color map showing how a guess matches against a target word
 * Returns array of [0=gray, 1=yellow, 2=green]
 * This handles duplicate letters correctly
 */
export const createColourMap = (guess, word) => {
    const guessArr = guess.toLowerCase().split("");
    const wordArr = word.toLowerCase().split("");
    const result = new Array(5).fill(0);
    const used = new Array(5).fill(false);
    
    // First pass: mark all exact matches (green)
    for (let i = 0; i < 5; i++) {
        if (guessArr[i] === wordArr[i]) {
            result[i] = 2;
            used[i] = true;
        }
    }
    
    // Second pass: mark present letters (yellow)
    for (let i = 0; i < 5; i++) {
        if (result[i] === 2) continue;
        
        for (let j = 0; j < 5; j++) {
            if (!used[j] && guessArr[i] === wordArr[j]) {
                result[i] = 1;
                used[j] = true;
                break;
            }
        }
    }
    
    return result;
};

/**
 * Extract constraints from grid (all previous guesses)
 */
export const extractConstraints = (grid, upToRow) => {
    const constraints = {
        exact: new Array(5).fill(null),      // Green: exact position
        contains: new Map(),                  // Yellow: letter must be in word, with excluded positions
        absent: new Set(),                    // Gray: letters not in word
        letterCounts: new Map(),              // Exact/minimum counts for letters
    };

    for (let row = 0; row < upToRow; row++) {
        const rowData = grid[row];
        const guess = rowData.map(cell => cell.letter).join('').toLowerCase();
        if (guess.length !== 5) continue;

        const letterInfo = new Map(); // Track all occurrences per letter in this guess
        
        // Collect all letter positions and colors
        for (let i = 0; i < 5; i++) {
            const letter = rowData[i].letter.toLowerCase();
            const color = rowData[i].color;
            
            if (!letterInfo.has(letter)) {
                letterInfo.set(letter, []);
            }
            letterInfo.set(letter, [...letterInfo.get(letter), { pos: i, color }]);
        }

        // Process each letter
        for (const [letter, occurrences] of letterInfo.entries()) {
            const greenCount = occurrences.filter(o => o.color === 'green').length;
            const yellowCount = occurrences.filter(o => o.color === 'yellow').length;
            const grayCount = occurrences.filter(o => o.color === 'gray').length;
            
            const inWordCount = greenCount + yellowCount;

            // Update exact positions (green)
            for (const occ of occurrences) {
                if (occ.color === 'green') {
                    constraints.exact[occ.pos] = letter;
                }
            }

            // Update contains (yellow) - letter must be in word but not at these positions
            if (yellowCount > 0) {
                if (!constraints.contains.has(letter)) {
                    constraints.contains.set(letter, { excludePositions: new Set(), minCount: 0 });
                }
                const info = constraints.contains.get(letter);
                for (const occ of occurrences) {
                    if (occ.color === 'yellow') {
                        info.excludePositions.add(occ.pos);
                    }
                }
                info.minCount = Math.max(info.minCount, inWordCount);
            }

            // Update letter counts
            if (inWordCount > 0) {
                const currentMin = constraints.letterCounts.get(letter) || { min: 0, exact: false };
                
                // If we have gray after yellow/green, we know the exact count
                if (grayCount > 0 && inWordCount > 0) {
                    constraints.letterCounts.set(letter, { min: inWordCount, exact: true });
                } else {
                    constraints.letterCounts.set(letter, { 
                        min: Math.max(currentMin.min, inWordCount),
                        exact: currentMin.exact
                    });
                }
            } else if (grayCount > 0 && inWordCount === 0) {
                // All gray - letter not in word
                constraints.absent.add(letter);
            }
        }
    }

    return constraints;
};

/**
 * Filter words based on constraints
 */
export const filterWords = (wordList, constraints) => {
    return wordList.filter(word => {
        const wordLower = word.toLowerCase();
        const letters = wordLower.split('');

        // Check exact positions (green)
        for (let i = 0; i < 5; i++) {
            if (constraints.exact[i] !== null && letters[i] !== constraints.exact[i]) {
                return false;
            }
        }

        // Check contains (yellow)
        for (const [letter, info] of constraints.contains.entries()) {
            if (!wordLower.includes(letter)) {
                return false;
            }
            
            // Check excluded positions
            for (const pos of info.excludePositions) {
                if (letters[pos] === letter) {
                    return false;
                }
            }
            
            // Check minimum count
            const count = letters.filter(l => l === letter).length;
            if (count < info.minCount) {
                return false;
            }
        }

        // Check absent letters
        for (const letter of constraints.absent) {
            if (wordLower.includes(letter)) {
                return false;
            }
        }

        // Check letter counts
        for (const [letter, countInfo] of constraints.letterCounts.entries()) {
            const count = letters.filter(l => l === letter).length;
            if (countInfo.exact) {
                if (count !== countInfo.min) {
                    return false;
                }
            } else {
                if (count < countInfo.min) {
                    return false;
                }
            }
        }

        return true;
    });
};

/**
 * Calculate entropy (expected information) for a guess word
 * Higher entropy = more information gained on average
 */
export const calculateEntropy = (guessWord, possibleAnswers) => {
    if (possibleAnswers.length <= 1) return 0;

    const patternCounts = new Map();
    
    // Count how many words produce each pattern
    for (const answer of possibleAnswers) {
        const pattern = createColourMap(guessWord, answer).join('');
        patternCounts.set(pattern, (patternCounts.get(pattern) || 0) + 1);
    }

    // Calculate entropy: -Σ(p * log2(p))
    const total = possibleAnswers.length;
    let entropy = 0;

    for (const count of patternCounts.values()) {
        const probability = count / total;
        entropy -= probability * Math.log2(probability);
    }

    return entropy;
};

/**
 * Calculate expected number of remaining words after a guess
 * Lower is better (minimax approach)
 */
export const calculateExpectedSize = (guessWord, possibleAnswers) => {
    if (possibleAnswers.length <= 1) return 0;

    const patternCounts = new Map();
    
    for (const answer of possibleAnswers) {
        const pattern = createColourMap(guessWord, answer).join('');
        patternCounts.set(pattern, (patternCounts.get(pattern) || 0) + 1);
    }

    // Expected value of remaining words
    const total = possibleAnswers.length;
    let expectedSize = 0;

    for (const count of patternCounts.values()) {
        const probability = count / total;
        expectedSize += probability * count;
    }

    return expectedSize;
};

/**
 * Calculate position-specific letter frequencies
 */
export const calculatePositionFrequencies = (wordList) => {
    const posFreq = Array.from({ length: 5 }, () => new Map());
    const letterFreq = new Map();

    for (const word of wordList) {
        const letters = word.toLowerCase().split('');
        const seen = new Set();
        
        for (let i = 0; i < 5; i++) {
            const letter = letters[i];
            posFreq[i].set(letter, (posFreq[i].get(letter) || 0) + 1);
            
            if (!seen.has(letter)) {
                letterFreq.set(letter, (letterFreq.get(letter) || 0) + 1);
                seen.add(letter);
            }
        }
    }

    return { posFreq, letterFreq };
};

/**
 * Score a word based on letter frequencies (fast heuristic)
 */
export const scoreWordByFrequency = (word, wordList) => {
    const { posFreq, letterFreq } = calculatePositionFrequencies(wordList);
    const letters = word.toLowerCase().split('');
    const seen = new Set();
    
    let score = 0;
    
    // Position-specific score
    for (let i = 0; i < 5; i++) {
        score += (posFreq[i].get(letters[i]) || 0) * 2;
    }
    
    // Unique letter frequency score
    for (const letter of letters) {
        if (!seen.has(letter)) {
            score += (letterFreq.get(letter) || 0);
            seen.add(letter);
        }
    }
    
    // Bonus for unique letters (more information)
    const uniqueCount = seen.size;
    score *= (0.8 + uniqueCount * 0.04);
    
    return score;
};

/**
 * Get best suggestions using hybrid approach:
 * - Entropy for information gain
 * - Expected size for minimax
 * - Frequency for speed
 */
export const getBestGuesses = (possibleAnswers, allWords, maxCandidates = 10) => {
    if (possibleAnswers.length === 0) return [];
    if (possibleAnswers.length === 1) return possibleAnswers.slice(0, maxCandidates);
    if (possibleAnswers.length === 2) return possibleAnswers.slice(0, maxCandidates);

    const useFullCalculation = possibleAnswers.length > 2 && possibleAnswers.length <= 200;
    
    let candidates = [];
    
    if (useFullCalculation) {
        // Use expanded candidate pool for better information gain
        const candidatePool = possibleAnswers.length > 20 
            ? [...new Set([...possibleAnswers, ...allWords.slice(0, 200)])]
            : possibleAnswers;
        
        candidates = candidatePool.slice(0, Math.min(300, candidatePool.length));
    } else {
        // For large or small sets, just use possible answers
        candidates = possibleAnswers.slice(0, Math.min(200, possibleAnswers.length));
    }

    const scoredWords = [];

    for (const word of candidates) {
        let score;
        
        if (useFullCalculation) {
            // Use entropy + expected size for optimal play
            const entropy = calculateEntropy(word, possibleAnswers);
            const expectedSize = calculateExpectedSize(word, possibleAnswers);
            
            // Combine metrics: maximize entropy, minimize expected size
            score = entropy * 100 - expectedSize * 0.5;
            
            // Bonus for words in possible answers (might be correct)
            if (possibleAnswers.includes(word)) {
                score += 10;
            }
        } else {
            // Use fast frequency-based scoring
            score = scoreWordByFrequency(word, possibleAnswers);
            
            if (possibleAnswers.includes(word)) {
                score *= 1.3;
            }
        }

        scoredWords.push({ word, score });
    }

    // Sort by score (descending) and return top words
    scoredWords.sort((a, b) => b.score - a.score);
    
    return scoredWords.slice(0, maxCandidates).map(item => item.word);
};

/**
 * Get optimal first words (precomputed based on entropy analysis)
 */
export const getOptimalFirstWords = () => {
    return [
        'salet', 'reast', 'trace', 'crate', 'slate',
        'crane', 'slant', 'carte', 'soare', 'raise'
    ];
};

