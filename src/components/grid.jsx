import { useEffect, useRef } from 'react';
import './SolverModule.css';

const Grid = ({ grid, currentRow, currentCol, onCellClick }) => {
  const prevGridRef = useRef(grid);

  useEffect(() => {
    prevGridRef.current = grid;
  }, [grid]);

  return (
    <div className="grid">
      {grid.map((row, i) => (
        <div key={i} className="row">
          {row.map((cell, j) => {
            const isActive = currentCol === j && currentRow === i;
            const prevCell = prevGridRef.current?.[i]?.[j];
            const letterJustAdded = cell.letter && !prevCell?.letter;
            
            return (
              <div
                key={j}
                className={`cell ${cell.color} ${isActive ? 'active' : ''} ${letterJustAdded ? 'pop' : ''}`}
                onClick={() => onCellClick && onCellClick(i, j)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  // Only handle Space for accessibility (click), not Enter
                  // Enter is handled globally for submitting guesses
                  if (e.key === ' ') {
                    e.preventDefault();
                    onCellClick && onCellClick(i, j);
                  }
                }}
                aria-label={`Cell ${i + 1}, ${j + 1}: ${cell.letter || 'empty'}`}
                style={{
                  transition: 'all 0.15s ease-in-out',
                }}
              >
                {cell.letter}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default Grid;
