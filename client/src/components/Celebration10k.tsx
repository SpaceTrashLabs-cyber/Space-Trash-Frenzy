import { useEffect, useRef, useState } from 'react';
import Confetti from 'react-confetti';

interface Celebration10kProps {
  onClose: () => void;
}

export function Celebration10k({ onClose }: Celebration10kProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showPopup, setShowPopup] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleVideoEnd = () => {
      setShowPopup(true);
      timeoutRef.current = setTimeout(() => {
        onClose();
      }, 10000);
    };

    video.addEventListener('ended', handleVideoEnd);
    return () => {
      video.removeEventListener('ended', handleVideoEnd);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [onClose]);

  const handlePopupClick = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 5000,
        background: 'rgba(0, 0, 0, 0.9)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Confetti width={window.innerWidth} height={window.innerHeight} />

      <video
        ref={videoRef}
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: showPopup ? 'none' : 'block',
        }}
        autoPlay
        muted
        playsInline
      >
        <source src="/videos/10k-congrats.mp4" type="video/mp4" />
      </video>

      {showPopup && (
        <div
          onClick={handlePopupClick}
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'linear-gradient(180deg, rgba(0, 100, 200, 0.95) 0%, rgba(0, 30, 80, 0.95) 100%)',
            border: '4px solid #00ffff',
            borderRadius: '20px',
            padding: '40px 50px',
            maxWidth: '90vw',
            maxHeight: 'auto',
            textAlign: 'center',
            boxShadow: `
              0 0 50px rgba(0, 255, 255, 0.8),
              0 0 100px rgba(0, 150, 255, 0.4),
              inset 0 0 30px rgba(0, 255, 255, 0.1)
            `,
            zIndex: 5001,
            cursor: 'pointer',
            animation: 'popupPulse 0.6s ease-out',
          }}
        >
          <h1
            style={{
              color: '#00ffff',
              fontSize: 'clamp(24px, 6vw, 42px)',
              fontFamily: "'Arial Black', Arial, sans-serif",
              fontWeight: 900,
              margin: '0 0 15px 0',
              textShadow: `
                0 0 20px #00ffff,
                0 0 40px #0088ff,
                2px 2px 0 #004466
              `,
              letterSpacing: '1px',
            }}
          >
            BOOM! 10,000 POINTS
          </h1>

          <p
            style={{
              color: '#ffff00',
              fontSize: 'clamp(16px, 3.5vw, 24px)',
              fontFamily: "'Arial Black', Arial, sans-serif",
              fontWeight: 700,
              margin: '0 0 15px 0',
              lineHeight: '1.3',
              textShadow: '0 0 15px rgba(255, 255, 0, 0.6)',
            }}
          >
            You're the Galaxy's Garbage Guardian!
          </p>

          <p
            style={{
              color: '#88ff88',
              fontSize: 'clamp(14px, 3vw, 20px)',
              fontFamily: 'Arial, sans-serif',
              margin: '15px 0',
              lineHeight: '1.4',
              textShadow: '0 0 10px rgba(100, 255, 100, 0.4)',
            }}
          >
            Fly proud, Trashman!
            <br />
            <br />
            Few ever made it this far! 🚀
          </p>

          <p
            style={{
              color: '#aaccff',
              fontSize: 'clamp(11px, 2vw, 14px)',
              fontFamily: 'Arial, sans-serif',
              margin: '15px 0 0 0',
              opacity: 0.8,
            }}
          >
            Click to continue...
          </p>
        </div>
      )}

      <style>{`
        @keyframes popupPulse {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.8);
          }
          100% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
          }
        }
      `}</style>
    </div>
  );
}
