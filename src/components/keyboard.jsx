import './SolverModule.css';

const Keyboard = ({ onKeyPress, grid }) => {
  const rows = [
    ['Q','W','E','R','T','Y','U','I','O','P'],
    ['A','S','D','F','G','H','J','K','L'],
    ['Z','X','C','V','B','N','M']
  ];

  // Determine key state based on grid
  const getKeyState = (letter) => {
    let bestState = null; // null = default, 'gray', 'yellow', 'green'
    
    for (let row of grid) {
      for (let cell of row) {
        if (cell.letter?.toUpperCase() === letter) {
          if (cell.color === 'green') {
            bestState = 'green';
            break;
          } else if (cell.color === 'yellow' && bestState !== 'green') {
            bestState = 'yellow';
          } else if (cell.color === 'gray' && !bestState) {
            bestState = 'gray';
          }
        }
      }
      if (bestState === 'green') break;
    }
    
    return bestState;
  };

  return (
    <div className='left-panel'>
      <div className="keyboard">
        {rows.map((row, i) => (
          <div key={i} className="keyboard-row">
            {row.map((key) => {
              const keyState = getKeyState(key);
              const stateClass = keyState ? `key-${keyState}` : '';
              return (
                <button 
                  key={key} 
                  className={`keyboard-key ${stateClass}`}
                  onClick={() => onKeyPress(key.toLowerCase())}
                >
                  {key}
                </button>
              );
            })}
          </div>
        ))}
        <div className="keyboard-row">
          <button 
            className="keyboard-key enter-key" 
            onClick={() => onKeyPress("Enter")}
          >
            Enter
          </button>
          <button 
            className="keyboard-key backspace-key" 
            onClick={() => onKeyPress("Backspace")}
          >
            Backspace
          </button>
        </div>
      </div>
    </div>
  );
};

export default Keyboard;
