import { useState, useEffect } from 'react';

interface MainMenuProps {
  onStartGame: () => void;
  isGameOver: boolean;
  isMuted: boolean;
  onToggleSound: () => void;
  onShowLeaderboard: () => void;
}

export function MainMenu({ onStartGame, isGameOver, isMuted, onToggleSound, onShowLeaderboard }: MainMenuProps) {
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  const handleStartGame = () => {
    setIsExiting(true);
    setTimeout(() => {
      setIsVisible(false);
      onStartGame();
    }, 500);
  };

  useEffect(() => {
    if (isGameOver) {
      setIsVisible(true);
      setIsExiting(false);
    }
  }, [isGameOver]);

  if (!isVisible && !isGameOver) return null;

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100vw',
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(ellipse at center, rgba(0,20,40,0.95) 0%, rgba(0,5,15,0.98) 100%)',
          zIndex: 1000,
          opacity: isExiting ? 0 : 1,
          transition: 'opacity 0.5s ease-out',
          pointerEvents: isExiting ? 'none' : 'auto',
        }}
      >
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${(i * 37) % 100}%`,
              top: `${(i * 23) % 100}%`,
              width: `${1 + (i % 3)}px`,
              height: `${1 + (i % 3)}px`,
              background: 'white',
              borderRadius: '50%',
              opacity: 0.3 + (i % 5) * 0.15,
              animation: `twinkle ${2 + (i % 3)}s ease-in-out infinite`,
              animationDelay: `${(i % 10) * 0.2}s`,
            }}
          />
        ))}

        <div
          style={{
            textAlign: 'center',
            zIndex: 10,
          }}
        >
          <h1
            style={{
              fontSize: '56px',
              fontFamily: "'Arial Black', Arial, sans-serif",
              fontWeight: 900,
              color: '#ffffff',
              textShadow: `
                0 0 10px #00ffff,
                0 0 20px #00ffff,
                0 0 40px #00aaff,
                0 0 60px #0088ff,
                2px 2px 0 #004466
              `,
              letterSpacing: '4px',
              marginBottom: '10px',
              animation: 'glow 2s ease-in-out infinite alternate',
            }}
          >
            SPACE TRASH FRENZY
          </h1>

          <p
            style={{
              fontSize: '20px',
              fontFamily: 'Arial, sans-serif',
              color: '#88ccff',
              marginBottom: '50px',
              letterSpacing: '2px',
              textShadow: '0 0 10px rgba(100, 200, 255, 0.5)',
            }}
          >
            Grab trash • Grow huge • Save Earth
          </p>

          <button
            onClick={handleStartGame}
            style={{
              padding: '18px 60px',
              fontSize: '24px',
              fontFamily: "'Arial Black', Arial, sans-serif",
              fontWeight: 'bold',
              color: '#000',
              background: 'linear-gradient(180deg, #00ffff 0%, #00aaff 50%, #0088cc 100%)',
              border: 'none',
              borderRadius: '50px',
              cursor: 'pointer',
              boxShadow: `
                0 0 20px rgba(0, 255, 255, 0.6),
                0 0 40px rgba(0, 255, 255, 0.3),
                inset 0 2px 0 rgba(255,255,255,0.4)
              `,
              transition: 'all 0.3s ease',
              marginBottom: '20px',
              display: 'block',
              margin: '0 auto 20px auto',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'linear-gradient(180deg, #ffff00 0%, #ffaa00 50%, #ff8800 100%)';
              e.currentTarget.style.boxShadow = '0 0 30px rgba(255, 200, 0, 0.8), 0 0 60px rgba(255, 150, 0, 0.4), inset 0 2px 0 rgba(255,255,255,0.4)';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'linear-gradient(180deg, #00ffff 0%, #00aaff 50%, #0088cc 100%)';
              e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 255, 255, 0.6), 0 0 40px rgba(0, 255, 255, 0.3), inset 0 2px 0 rgba(255,255,255,0.4)';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            {isGameOver ? '🚛 PLAY AGAIN?' : '🚛 START GAME'}
          </button>

          <button
            onClick={onShowLeaderboard}
            style={{
              padding: '14px 40px',
              fontSize: '18px',
              fontFamily: 'Arial, sans-serif',
              fontWeight: 'bold',
              color: '#ffcc00',
              background: 'linear-gradient(180deg, rgba(255,170,0,0.3) 0%, rgba(200,100,0,0.3) 100%)',
              border: '2px solid #ffaa00',
              borderRadius: '30px',
              cursor: 'pointer',
              boxShadow: '0 0 15px rgba(255, 170, 0, 0.4)',
              transition: 'all 0.3s ease',
              marginBottom: '15px',
              display: 'block',
              margin: '0 auto 15px auto',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'linear-gradient(180deg, rgba(255,200,0,0.5) 0%, rgba(255,150,0,0.5) 100%)';
              e.currentTarget.style.transform = 'scale(1.03)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'linear-gradient(180deg, rgba(255,170,0,0.3) 0%, rgba(200,100,0,0.3) 100%)';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            🏆 LEADERBOARDS
          </button>

          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginTop: '10px' }}>
            <button
              onClick={() => setShowHowToPlay(true)}
              style={{
                padding: '12px 25px',
                fontSize: '14px',
                fontFamily: 'Arial, sans-serif',
                color: '#aaccff',
                background: 'rgba(50, 100, 150, 0.3)',
                border: '1px solid #6699cc',
                borderRadius: '20px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(80, 130, 180, 0.5)';
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(50, 100, 150, 0.3)';
                e.currentTarget.style.color = '#aaccff';
              }}
            >
              ❓ How to Play
            </button>

            <button
              onClick={onToggleSound}
              style={{
                padding: '12px 25px',
                fontSize: '14px',
                fontFamily: 'Arial, sans-serif',
                color: isMuted ? '#ff6666' : '#66ff66',
                background: isMuted ? 'rgba(150, 50, 50, 0.3)' : 'rgba(50, 150, 50, 0.3)',
                border: `1px solid ${isMuted ? '#cc6666' : '#66cc66'}`,
                borderRadius: '20px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = isMuted ? 'rgba(180, 80, 80, 0.5)' : 'rgba(80, 180, 80, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = isMuted ? 'rgba(150, 50, 50, 0.3)' : 'rgba(50, 150, 50, 0.3)';
              }}
            >
              {isMuted ? '🔇 Sound OFF' : '🔊 Sound ON'}
            </button>
          </div>

          <p
            style={{
              position: 'absolute',
              bottom: '20px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '12px',
              color: '#668899',
              fontFamily: 'Arial, sans-serif',
            }}
          >
            Made by <span style={{ color: '#88aacc', cursor: 'pointer' }}>SpaceTrash Labs</span> 🛸
          </p>
        </div>
      </div>

      {showHowToPlay && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0, 0, 0, 0.85)',
            zIndex: 1100,
          }}
          onClick={() => setShowHowToPlay(false)}
        >
          <div
            style={{
              background: 'linear-gradient(180deg, #001830 0%, #000a15 100%)',
              border: '2px solid #00aaff',
              borderRadius: '20px',
              padding: '20px 25px',
              maxWidth: 'min(90vw, 500px)',
              maxHeight: '85vh',
              overflowY: 'auto',
              boxShadow: '0 0 30px rgba(0, 170, 255, 0.4)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              style={{
                color: '#00ffff',
                fontSize: 'clamp(20px, 5vw, 28px)',
                fontFamily: "'Arial Black', Arial, sans-serif",
                marginBottom: '15px',
                textAlign: 'center',
                textShadow: '0 0 10px rgba(0, 255, 255, 0.5)',
              }}
            >
              🎮 How to Play
            </h2>

            <div style={{ color: '#ccddff', fontSize: 'clamp(13px, 3vw, 16px)', lineHeight: 1.6, fontFamily: 'Arial, sans-serif' }}>
              <p style={{ marginBottom: '10px' }}>
                <strong style={{ color: '#00ffff' }}>🚛 Move:</strong> Use your mouse or touch to control the dump truck
              </p>
              <p style={{ marginBottom: '10px' }}>
                <strong style={{ color: '#66ff66' }}>♻️ Collect:</strong> Grab space debris (bottles, bags, cans) to grow bigger and score points
              </p>
              <p style={{ marginBottom: '10px' }}>
                <strong style={{ color: '#ff6666' }}>☄️ Avoid:</strong> Dodge meteors and comets - they'll destroy your truck!
              </p>
              <p style={{ marginBottom: '8px' }}>
                <strong style={{ color: '#ffff00' }}>⚡ Power-ups:</strong>
              </p>
              <ul style={{ marginLeft: '20px', marginBottom: '10px', paddingLeft: '5px' }}>
                <li style={{ marginBottom: '5px' }}><span style={{ color: '#00ffff' }}>🛰️ Satellite</span> - Orbiting shield destroys hazards</li>
                <li style={{ marginBottom: '5px' }}><span style={{ color: '#ff00ff' }}>🔋 Magnet</span> - Attracts nearby debris</li>
                <li style={{ marginBottom: '5px' }}><span style={{ color: '#ff6600' }}>⏱️ Temporal Dilation</span> - Slows down meteors and hazards</li>
                <li><span style={{ color: '#00ffc8' }}>🛸 EMP</span> - Collected at 500 points, left-click to activate and clear all hazards!</li>
              </ul>
            </div>

            <button
              onClick={() => setShowHowToPlay(false)}
              style={{
                marginTop: '15px',
                padding: '10px 30px',
                fontSize: 'clamp(13px, 3vw, 16px)',
                fontFamily: 'Arial, sans-serif',
                fontWeight: 'bold',
                color: '#000',
                background: 'linear-gradient(180deg, #00ffff 0%, #00aaff 100%)',
                border: 'none',
                borderRadius: '25px',
                cursor: 'pointer',
                display: 'block',
                margin: '15px auto 0 auto',
                boxShadow: '0 0 15px rgba(0, 255, 255, 0.5)',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              Got it!
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }
        @keyframes glow {
          0% { text-shadow: 0 0 10px #00ffff, 0 0 20px #00ffff, 0 0 40px #00aaff, 0 0 60px #0088ff, 2px 2px 0 #004466; }
          100% { text-shadow: 0 0 15px #00ffff, 0 0 30px #00ffff, 0 0 50px #00ccff, 0 0 70px #00aaff, 2px 2px 0 #004466; }
        }
      `}</style>
    </>
  );
}
