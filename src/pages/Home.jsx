import React, { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Footer from '../components/Footer';
import InterviewSetup from './InterviewSetup';
import InterviewRoom from './InterviewRoom';
import { useTheme } from '../components/ThemeContext';

function Home() {
  const { theme } = useTheme();
  const [showOffer, setShowOffer] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [offerEverShown, setOfferEverShown] = useState(false);
  const [openedByUser, setOpenedByUser] = useState(false);

  useEffect(() => {
    // Detect device type
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const offerData = localStorage.getItem('offerModalShown');
    let expired = false;
    if (offerData) {
      try {
        const { timestamp } = JSON.parse(offerData);
        if (Date.now() - timestamp > 60 * 60 * 1000) { // 1 hour
          expired = true;
        }
      } catch {
        expired = true;
      }
    }
    if (!offerData || expired) {
      setShowOffer(true);
      setOfferEverShown(false);
      setOpenedByUser(false);
      if (expired) localStorage.removeItem('offerModalShown');
    } else {
      setShowOffer(false);
      setOfferEverShown(true);
      setOpenedByUser(false);
    }
  }, []);

  const handleClose = () => {
    setShowOffer(false);
    setOfferEverShown(true);
    setOpenedByUser(false);
    localStorage.setItem('offerModalShown', JSON.stringify({ timestamp: Date.now() }));
  };

  const handleFloatingClick = () => {
    setShowOffer(true);
    setOpenedByUser(true);
  };

  // Only auto-open modal if not opened by user click
  useEffect(() => {
    if (showOffer && openedByUser) {
      // If modal is open due to user click, do not auto-set localStorage
      return;
    }
    if (showOffer && !openedByUser) {
      // If modal is auto-opened, do nothing (will set localStorage on close)
      return;
    }
  }, [showOffer, openedByUser]);

  return (
    <div className={`min-h-screen ${theme === 'dark' 
      ? 'bg-[#030203] text-white' 
      : 'bg-gradient-to-br from-white via-[#F5F8FC] to-[#F0F4FF] text-gray-800'
    }`}>
      <Hero/>
      {/* Offer Modal */}
      {showOffer && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}
        className='max-sm:w-[70vw] max-sm:h-[50vh]'>
          <div style={{
            background: theme === 'dark' ? 'rgba(12, 12, 20, 0.95)' : '#fff',
            borderRadius: 16,
            padding: 0,
            maxWidth: isMobile ? '80vw' : '400px',
            width: isMobile ? '80vw' : '400px',
            boxShadow: theme === 'dark' 
              ? '0 8px 32px rgba(112, 66, 248, 0.2), 0 0 0 1px rgba(112, 66, 248, 0.1)' 
              : '0 8px 32px rgba(0,0,0,0.2)',
            position: 'relative',
            textAlign: 'center',
            border: theme === 'dark' ? '1px solid rgba(112, 66, 248, 0.2)' : 'none'
          }}>
            <img
              src={isMobile ? 'https://i.ibb.co/C3P1DS9L/offerbigscreen.png' : 'https://i.ibb.co/C3P1DS9L/offerbigscreen.png'}
              alt="Offer"
              style={{ }}
              className='w-full h-full object-cover rounded-2xl'
            />
            <button
              onClick={handleClose}
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                background: theme === 'dark' ? '#7042F8' : '#f44336',
                color: '#fff',
                border: 'none',
                borderRadius: '50%',
                width: 32,
                height: 32,
                fontSize: 18,
                cursor: 'pointer',
                zIndex: 10
              }}
              className="hover:scale-110 transition-transform duration-200"
              aria-label="Close offer modal"
            >
              &times;
            </button>
          </div>
        </div>
      )}
      {/* Floating Offer Icon */}
      {offerEverShown && !showOffer && (
        <button
          onClick={handleFloatingClick}
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: theme === 'dark' 
              ? 'linear-gradient(135deg, #7042F8 0%, #00D4FF 100%)'
              : '#fff',
            border: theme === 'dark' 
              ? '2px solid rgba(112, 66, 248, 0.3)'
              : '2px solid #eee',
            borderRadius: '50%',
            width: 64,
            height: 64,
            boxShadow: theme === 'dark'
              ? '0 8px 32px rgba(112, 66, 248, 0.3)'
              : '0 4px 16px rgba(0,0,0,0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999
          }}
          className="hover:scale-110 transition-all duration-300"
          aria-label="Show offer"
        >
          <img
            src='https://i.ibb.co/svzMw1Gy/offer.png'
            alt="Offer Icon"
            className='w-20 p-1 rounded-full'
          />
        </button>
      )}
    </div>
  )
}

export default Home