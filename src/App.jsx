import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Solverwordle from './components/Solver-wordle';
import WordleGameWrapper from './pages/WordleGameWrapper';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Solverwordle />} />
        <Route path="/play" element={<WordleGameWrapper />} />
      </Routes>
    </Router>
  );
}

export default App;
