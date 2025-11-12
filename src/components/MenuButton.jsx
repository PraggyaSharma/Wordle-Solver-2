import './MenuButton.css';

const MenuButton = ({ onClick }) => {
    return (
        <button 
            className="menu-button" 
            onClick={onClick}
            aria-label="Open menu"
        >
            <svg 
                className="menu-icon" 
                width="24" 
                height="24" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2"
                strokeLinecap="round"
            >
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
        </button>
    );
};

export default MenuButton;

