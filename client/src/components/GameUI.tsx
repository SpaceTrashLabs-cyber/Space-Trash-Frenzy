type PowerUpType = 'shield' | 'speed' | 'magnet' | 'emp';

interface ActivePowerUp {
  type: PowerUpType;
  duration: number;
}

interface GameUIProps {
  score: number;
  gameTime: number;
  highScore: number;
  fact: string;
  showFact: boolean;
  isRoast: boolean;
  activePowerUps: ActivePowerUp[];
  currentWave: number;
  showWaveAnnouncement: boolean;
  empCharges?: number;
  livesRemaining?: number;
  maxLives?: number;
  isMobile?: boolean;
}

// Mobile-only HUD size fix — desktop untouched
export function GameUI({ score, gameTime, highScore, fact, showFact, isRoast, activePowerUps, currentWave, showWaveAnnouncement, empCharges = 0, livesRemaining = 3, maxLives = 5, isMobile = false }: GameUIProps) {
  const formatTime = (frames: number) => {
    const totalSeconds = Math.floor(frames / 60);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };
  const powerUpNames: { [key: string]: string } = {
    shield: 'SHIELD',
    speed: 'TEMPORAL DILATION',
    magnet: 'MAGNET',
    emp: 'EMP BLAST',
  };

  const powerUpColors: { [key: string]: string } = {
    shield: '#00ccff',
    speed: '#9966ff',
    magnet: '#cc66ff',
    emp: '#00ffc8',
  };

  // Mobile-only HUD size fix — desktop untouched
  // m() returns mobile value when isMobile is true, desktop value otherwise
  const m = isMobile;

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: m ? '4px' : '12px',
          left: m ? '4px' : '12px',
          zIndex: 10,
          color: '#c0d0e0',
          fontFamily: '"Segoe UI", "Roboto", "Arial", sans-serif',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(30, 40, 60, 0.6) 0%, rgba(20, 30, 50, 0.63) 100%)',
            padding: m ? '4px 6px' : '8px 12px',
            borderRadius: m ? '3px' : '6px',
            border: '1px solid rgba(80, 120, 160, 0.28)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.035)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <div style={{ 
            fontSize: m ? '5px' : '9px', 
            color: '#6080a0', 
            letterSpacing: m ? '0.75px' : '1.5px',
            marginBottom: m ? '1px' : '2px',
            textTransform: 'uppercase' as const,
          }}>
            SCORE
          </div>
          <div style={{ 
            fontSize: m ? '10px' : '18px', 
            fontWeight: '600',
            color: '#ffffff',
            textShadow: '0 0 10px rgba(100, 200, 255, 0.5)',
            letterSpacing: '0.5px',
          }}>
            {score.toLocaleString()}
          </div>
          
          <div style={{ 
            marginTop: m ? '3px' : '6px',
            display: 'flex',
            gap: m ? '6px' : '12px',
            fontSize: m ? '6px' : '11px',
          }}>
            <div>
              <div style={{ fontSize: m ? '4px' : '8px', color: '#5a7a9a', letterSpacing: '0.5px' }}>TIME</div>
              <div style={{ fontSize: m ? '7px' : '13px', fontWeight: '500', color: '#88aacc', marginTop: '1px' }}>{formatTime(gameTime)}</div>
            </div>
            <div>
              <div style={{ fontSize: m ? '4px' : '8px', color: '#5a7a9a', letterSpacing: '0.5px' }}>BEST</div>
              <div style={{ fontSize: m ? '7px' : '13px', fontWeight: '500', color: '#88aacc', marginTop: '1px' }}>{highScore.toLocaleString()}</div>
            </div>
          </div>

          <div style={{ 
            marginTop: m ? '3px' : '6px',
            paddingTop: m ? '3px' : '6px',
            borderTop: '1px solid rgba(80, 120, 160, 0.3)',
          }}>
            <div style={{ fontSize: m ? '4px' : '8px', color: '#5a7a9a', letterSpacing: '0.5px' }}>LIVES</div>
            <div style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: m ? '2px' : '4px',
              marginTop: m ? '1px' : '2px',
            }}>
              {Array.from({ length: maxLives }).map((_, i) => {
                const iconSize = m ? 7 : 14;
                return (
                  <div
                    key={i}
                    style={{
                      width: `${iconSize}px`,
                      height: `${iconSize}px`,
                      opacity: i < livesRemaining ? 1 : 0.3,
                      filter: i < livesRemaining ? 'none' : 'grayscale(100%)',
                    }}
                  >
                    <svg viewBox="0 0 24 24" width={iconSize} height={iconSize}>
                      <path
                        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                        fill={i < livesRemaining ? '#ff4466' : '#333344'}
                        stroke={i < livesRemaining ? '#ff6688' : '#555566'}
                        strokeWidth="1"
                      />
                    </svg>
                  </div>
                );
              })}
              <span style={{ 
                fontSize: m ? '6px' : '11px', 
                color: livesRemaining > 1 ? '#88aacc' : '#ff6666',
                marginLeft: m ? '2px' : '4px',
                fontWeight: '500',
              }}>
                {livesRemaining}/{maxLives}
              </span>
            </div>
          </div>
          
          {empCharges > 0 && (
            <div style={{ 
              marginTop: m ? '3px' : '6px',
              paddingTop: m ? '3px' : '6px',
              borderTop: '1px solid rgba(80, 120, 160, 0.3)',
            }}>
              <div style={{ fontSize: m ? '4px' : '8px', color: '#5a7a9a', letterSpacing: '0.5px' }}>EMP</div>
              <div style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: m ? '2px' : '3px',
                marginTop: m ? '1px' : '2px',
              }}>
                {Array.from({ length: empCharges }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: m ? '6px' : '12px',
                      height: m ? '6px' : '12px',
                      borderRadius: '50%',
                      background: 'radial-gradient(circle at 30% 30%, #00ffc8, #008866)',
                      boxShadow: '0 0 6px rgba(0, 255, 200, 0.6)',
                      border: '1px solid rgba(0, 255, 200, 0.4)',
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
        
        {activePowerUps.length > 0 && (
          <div
            style={{
              marginTop: m ? '3px' : '6px',
              background: 'linear-gradient(135deg, rgba(30, 40, 60, 0.8) 0%, rgba(20, 30, 50, 0.85) 100%)',
              padding: m ? '3px 5px' : '6px 10px',
              borderRadius: m ? '3px' : '6px',
              border: '1px solid rgba(80, 120, 160, 0.3)',
              boxShadow: '0 2px 12px rgba(0, 0, 0, 0.4)',
            }}
          >
            <div style={{ fontSize: m ? '4px' : '8px', color: '#5a7a9a', letterSpacing: '1px', marginBottom: m ? '2px' : '3px' }}>
              ACTIVE
            </div>
            {activePowerUps.map((powerUp, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: m ? '3px' : '6px',
                  marginTop: index > 0 ? (m ? '2px' : '3px') : '0',
                  fontSize: m ? '5px' : '10px',
                }}
              >
                <div
                  style={{
                    width: m ? '3px' : '6px',
                    height: m ? '3px' : '6px',
                    borderRadius: '50%',
                    backgroundColor: powerUpColors[powerUp.type],
                    boxShadow: `0 0 6px ${powerUpColors[powerUp.type]}`,
                    flexShrink: 0,
                  }}
                />
                <div style={{ 
                  color: powerUpColors[powerUp.type],
                  fontWeight: '500',
                  letterSpacing: '0.3px',
                  flex: 1,
                }}>
                  {powerUpNames[powerUp.type]}
                </div>
                <div style={{ 
                  fontSize: m ? '5px' : '9px', 
                  color: '#6080a0',
                }}>
                  {Math.ceil(powerUp.duration / 60)}s
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showWaveAnnouncement && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'linear-gradient(135deg, rgba(40, 50, 70, 0.95) 0%, rgba(25, 35, 55, 0.98) 100%)',
            padding: '24px 60px',
            borderRadius: '8px',
            border: '2px solid rgba(255, 170, 68, 0.6)',
            boxShadow: '0 8px 40px rgba(0, 0, 0, 0.6), 0 0 60px rgba(255, 170, 68, 0.2)',
            zIndex: 100,
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <div style={{ 
            fontSize: '14px', 
            color: '#8899aa', 
            letterSpacing: '4px',
            marginBottom: '6px',
          }}>
            INCOMING
          </div>
          <div style={{ 
            fontSize: '52px', 
            fontWeight: '700',
            color: '#ffaa44',
            textShadow: '0 0 20px rgba(255, 170, 68, 0.6)',
            letterSpacing: '4px',
          }}>
            WAVE {currentWave}
          </div>
        </div>
      )}

      {showFact && (
        <div
          style={{
            position: 'absolute',
            bottom: m ? '4px' : '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: isRoast 
              ? 'linear-gradient(135deg, rgba(80, 30, 30, 0.9) 0%, rgba(60, 20, 20, 0.95) 100%)'
              : 'linear-gradient(135deg, rgba(30, 50, 70, 0.9) 0%, rgba(20, 40, 60, 0.95) 100%)',
            padding: m ? '4px 10px' : '12px 20px',
            borderRadius: m ? '4px' : '6px',
            border: isRoast 
              ? '1px solid rgba(255, 100, 100, 0.4)' 
              : '1px solid rgba(80, 160, 200, 0.4)',
            boxShadow: isRoast 
              ? '0 4px 20px rgba(255, 80, 80, 0.2)' 
              : '0 4px 20px rgba(0, 150, 200, 0.15)',
            fontSize: m ? '8px' : '13px',
            maxWidth: m ? '95%' : '75%',
            color: isRoast ? '#ff8888' : '#a0c8e0',
            fontFamily: '"Segoe UI", "Roboto", "Arial", sans-serif',
            zIndex: 10,
            textAlign: 'center',
            pointerEvents: 'none',
            letterSpacing: '0.3px',
            lineHeight: m ? '1.2' : '1.4',
            whiteSpace: m ? 'nowrap' as const : 'normal' as const,
          }}
        >
          {fact}
        </div>
      )}
    </>
  );
}
