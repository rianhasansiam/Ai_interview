import { useState, useEffect } from 'react';

const TypewriterText = ({ 
  text, 
  speed = 50, 
  onComplete = () => {},
  className = "",
  startDelay = 0,
  cursor = true 
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [showCursor, setShowCursor] = useState(true);

  useEffect(() => {
    // Reset state when text changes
    setDisplayedText('');
    setCurrentIndex(0);
    setIsComplete(false);
    setShowCursor(true);
  }, [text]);

  useEffect(() => {
    if (!text || currentIndex >= text.length) {
      if (!isComplete && currentIndex >= text.length) {
        setIsComplete(true);
        onComplete();
        // Hide cursor after completion if enabled
        if (cursor) {
          setTimeout(() => setShowCursor(false), 1000);
        }
      }
      return;
    }

    const timeout = setTimeout(() => {
      setDisplayedText(prev => prev + text[currentIndex]);
      setCurrentIndex(prev => prev + 1);
    }, currentIndex === 0 ? startDelay : speed);

    return () => clearTimeout(timeout);
  }, [text, currentIndex, speed, startDelay, onComplete, isComplete, cursor]);

  // Cursor blinking effect
  useEffect(() => {
    if (!cursor || !showCursor) return;
    
    const cursorInterval = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 500);

    return () => clearInterval(cursorInterval);
  }, [cursor, showCursor]);

  return (
    <span className={className}>
      {displayedText}
      {cursor && !isComplete && (
        <span className={`inline-block w-0.5 h-4 bg-current ml-1 ${showCursor ? 'opacity-100' : 'opacity-0'} transition-opacity duration-100`}>
          |
        </span>
      )}
    </span>
  );
};

export default TypewriterText;
