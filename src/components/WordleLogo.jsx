import './WordleLogo.css';

const WordleLogo = () => {
    return (
        <div className="wordle-logo" aria-label="Wordle Logo">
            <div className="logo-row">
                <div className="logo-tile green"></div>
                <div className="logo-tile yellow"></div>
                <div className="logo-tile gray"></div>
            </div>
            <div className="logo-row">
                <div className="logo-tile gray"></div>
                <div className="logo-tile green"></div>
                <div className="logo-tile yellow"></div>
            </div>
            <div className="logo-row">
                <div className="logo-tile yellow"></div>
                <div className="logo-tile gray"></div>
                <div className="logo-tile green"></div>
            </div>
        </div>
    );
};

export default WordleLogo;

