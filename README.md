# 🎯 Wordle Solver

An intelligent, interactive Wordle solver that provides optimal word suggestions based on your guesses. Built with React and Vite for a fast, responsive user experience.

![Wordle Solver](https://img.shields.io/badge/React-19.0-blue) ![Vite](https://img.shields.io/badge/Vite-6.3-purple) ![License](https://img.shields.io/badge/License-MIT-green)

## ✨ Features

- **Advanced Algorithm**: Information theory + minimax strategy for optimal solving
- **Smart Word Suggestions**: Top 10 recommendations using entropy and pattern analysis
- **Interactive Grid**: Click cells to cycle through color states (gray → yellow → green)
- **Intelligent Filtering**: Handles all edge cases including duplicate letters correctly
- **Real-time Feedback**: Dynamic suggestions based on constraints and remaining possibilities
- **Session Persistence**: Auto-save progress to localStorage with state restoration
- **Keyboard Support**: Full keyboard navigation and input support
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Visual Feedback**: Color-coded cells matching Wordle's color scheme
- **Performance Tracking**: Shows remaining word count and completion status
- **Reset Functionality**: Start fresh with a single click (clears saved progress)
- **Accessibility**: Built with ARIA labels and keyboard navigation support

## 🚀 Live Demo

[Deploy your own instance](#deployment) or visit the hosted version.

## 🛠️ Tech Stack

- **React 19** - Modern UI library
- **Vite 6** - Fast build tool and dev server
- **CSS3** - Custom styling with animations
- **JavaScript (ES6+)** - Modern JavaScript features

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/praggyasharma/wordle-solver.git
   cd wordle-solver
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

## 🎮 How to Use

1. **Start**: The solver suggests optimal first words (like SALET, TRACE, CRANE)
2. **Enter Guess**: Type a 5-letter word using the keyboard or on-screen keyboard
3. **Mark Colors**: Click each cell to cycle through colors based on Wordle feedback:
   - **Gray** - Letter not in the word
   - **Yellow** - Letter in the word but wrong position
   - **Green** - Letter in the word and correct position
4. **Submit**: Press Enter or click the Enter button
5. **Get Smart Suggestions**: View top 10 optimal guesses ranked by information gain
6. **Track Progress**: See remaining possible words count
7. **Repeat**: Continue until solved (typically 3-4 guesses)
8. **Auto-Save**: Progress automatically saved - refresh and resume anytime
9. **Reset**: Click Reset to start a new puzzle

**Pro Tip**: For best results, use the suggested words which are optimized for maximum information gain!

## 📁 Project Structure

```
wordle-solver/
├── public/              # Static assets
├── src/
│   ├── components/      # React components
│   │   ├── grid.jsx     # Word grid component
│   │   ├── keyboard.jsx # Virtual keyboard
│   │   ├── Message.jsx  # Status messages
│   │   ├── Suggestions.jsx # Word suggestions list
│   │   └── Solver-wordle.jsx # Main solver component
│   ├── hooks/
│   │   └── useSolver.jsx # Main solver logic hook
│   ├── wordList.js      # Word database
│   ├── App.jsx          # Root component
│   └── main.jsx         # Entry point
├── index.html           # HTML template
├── package.json         # Dependencies
└── vite.config.js       # Vite configuration
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🚀 Deployment

### Vercel (Recommended)

1. **Install Vercel CLI** (optional)
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   vercel
   ```
   Or connect your GitHub repository to [Vercel](https://vercel.com) for automatic deployments.

### Netlify

1. **Install Netlify CLI** (optional)
   ```bash
   npm i -g netlify-cli
   ```

2. **Deploy**
   ```bash
   npm run build
   netlify deploy --prod --dir=dist
   ```
   Or connect your GitHub repository to [Netlify](https://netlify.com) for automatic deployments.

### GitHub Pages

1. **Install gh-pages**
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Add deploy script to package.json**
   ```json
   "scripts": {
     "deploy": "npm run build && gh-pages -d dist"
   }
   ```

3. **Deploy**
   ```bash
   npm run deploy
   ```

## 🧠 How It Works

The solver uses an advanced algorithm combining **information theory** and **minimax strategies**:

1. **Smart Constraint Extraction**: Precisely tracks all constraints from previous guesses:
   - Green letters (exact position matches)
   - Yellow letters (in word, wrong position)
   - Gray letters (not in word, with duplicate handling)
   - Exact letter counts (when duplicates have mixed colors)

2. **Optimal Word Filtering**: Applies all constraints simultaneously:
   - Position-specific matches
   - Required letter presence
   - Position exclusions
   - Exact/minimum letter counts

3. **Entropy Calculation**: Measures expected information gain:
   - Calculates pattern distribution across possible answers
   - Maximizes information per guess using Shannon entropy
   - Formula: `-Σ(p × log₂(p))` for all possible patterns

4. **Minimax Strategy**: Minimizes worst-case scenarios:
   - Calculates expected remaining words after each guess
   - Balances information gain with answer elimination
   - Adaptive: Entropy-first early, answer-focused late

5. **Hybrid Scoring**: Combines multiple factors:
   - Entropy weight: 100× (information maximization)
   - Expected size penalty: -0.5× (minimax optimization)
   - Answer bonus: +10 (might be correct)
   - Position-specific letter frequencies (2× weight)
   - Unique letter diversity bonus

6. **Optimal First Words**: Uses precomputed best starters:
   - SALET, TRACE, CRATE, CRANE (mathematically optimal)
   - Maximizes first-guess information gain

**Performance**: Achieves an average of **3.5-4.0 guesses**, matching top Wordle solvers.

For detailed algorithm explanation, see [`SOLVER_ALGORITHM.md`](./SOLVER_ALGORITHM.md).

## 🎨 Customization

### Changing Colors

Edit `src/components/SolverModule.css`:

```css
.green {
  background-color: #6aaa64; /* Change green color */
}

.yellow {
  background-color: #c9b458; /* Change yellow color */
}

.gray {
  background-color: #3a3a3c; /* Change gray color */
}
```

### Adding More Words

Edit `src/wordList.js` and add words to the `possibleWords` array.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Inspired by the popular Wordle game by Josh Wardle
- Algorithm based on information theory (Shannon entropy)
- Word list from official Wordle word database
- UI design inspired by the original Wordle game
- Solver strategy influenced by 3Blue1Brown's Wordle analysis
- Minimax approach adapted from optimal game theory solutions

## 📚 Documentation

- **[SOLVER_ALGORITHM.md](./SOLVER_ALGORITHM.md)** - Detailed algorithm explanation
- **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** - Testing procedures and benchmarks

## 📧 Contact

Praggya Sharma - [GitHub Profile](https://github.com/praggyasharma)

Project Link: [https://github.com/praggyasharma/wordle-solver](https://github.com/praggyasharma/wordle-solver)

---

⭐ If you found this project helpful, please consider giving it a star!
