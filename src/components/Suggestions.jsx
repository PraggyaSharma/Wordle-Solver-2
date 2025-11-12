import './SolverModule.css';

const Suggestions = ({ list, isLoading }) => {
  if (isLoading) {
    return (
      <div className="right-panel">
        <div className="loading-spinner">Loading suggestions...</div>
      </div>
    );
  }

  if (!list || list.length === 0) {
    return (
      <div className="right-panel">
        <p className="no-suggestions">Enter your first guess to see suggestions</p>
      </div>
    );
  }

  return (
    <div className="right-panel">
      <div className="suggestions-container">
        <h3 className="suggestions-title">Top Suggestions:</h3>
        <ul className="suggestion-list">
          {list.map((word, idx) => (
            <li key={idx} className="suggestion-item">
              <span className="suggestion-rank">{idx + 1}.</span>
              <span className="suggestion-word">{word.toUpperCase()}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Suggestions;
