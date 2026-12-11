import { useState } from 'react';

interface SubmitResult {
  rank: number;
  isTop50: boolean;
  totalScores: number;
}

interface ScoreSubmitProps {
  score: number;
  gameTime: number;
  wave: number;
  roast: string;
  onSubmit: (name: string) => Promise<SubmitResult | null>;
  onSkip: () => void;
  onTryAgain: () => void;
}

export function ScoreSubmit({ score, gameTime, wave, roast, onSubmit, onSkip, onTryAgain }: ScoreSubmitProps) {
  const [playerName, setPlayerName] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null);

  const formatTime = (frames: number) => {
    const totalSeconds = Math.floor(frames / 60);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = playerName.trim();
    
    if (!trimmedName) {
      setError('Please enter your name');
      return;
    }
    
    if (trimmedName.length < 2) {
      setError('Name must be at least 2 characters');
      return;
    }
    
    setIsSubmitting(true);
    setError('');
    
    try {
      const result = await onSubmit(trimmedName);
      if (result) {
        setSubmitResult(result);
      }
    } catch (err) {
      setError('Failed to submit score. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.9)',
        zIndex: 1000,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
          padding: '40px',
          borderRadius: '20px',
          maxWidth: '500px',
          width: '90%',
          border: '3px solid #ffaa00',
        }}
      >
        <h2
          style={{
            color: '#ffaa00',
            textAlign: 'center',
            marginBottom: '10px',
            fontSize: '32px',
            fontFamily: 'Arial, sans-serif',
          }}
        >
          Game Over!
        </h2>

        {roast && !submitResult && (
          <div
            style={{
              color: '#ff6666',
              textAlign: 'center',
              marginBottom: '30px',
              fontSize: '16px',
              fontStyle: 'italic',
              fontFamily: 'Arial, sans-serif',
            }}
          >
            {roast}
          </div>
        )}

        <div
          style={{
            color: 'white',
            textAlign: 'center',
            marginBottom: '30px',
            fontSize: '20px',
          }}
        >
          <div style={{ marginBottom: '10px' }}>
            Orbital Debris: <span style={{ color: '#ffaa00', fontWeight: 'bold' }}>{score.toLocaleString()}</span>
          </div>
          <div style={{ marginBottom: '10px' }}>
            Time in Space: <span style={{ color: '#ffaa00', fontWeight: 'bold' }}>{formatTime(gameTime)}</span>
          </div>
        </div>

        {submitResult ? (
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                background: submitResult.isTop50 
                  ? 'linear-gradient(135deg, #2a4a2e 0%, #1a3a1e 100%)'
                  : 'linear-gradient(135deg, #2a2a4e 0%, #1a1a3e 100%)',
                padding: '20px',
                borderRadius: '15px',
                marginBottom: '25px',
                border: submitResult.isTop50 ? '2px solid #00ff88' : '2px solid #8888ff',
              }}
            >
              {submitResult.isTop50 ? (
                <>
                  <div style={{ color: '#00ff88', fontSize: '24px', fontWeight: 'bold', marginBottom: '10px' }}>
                    You made the Top 50!
                  </div>
                  <div style={{ color: 'white', fontSize: '18px' }}>
                    Your Rank: <span style={{ color: '#ffaa00', fontWeight: 'bold' }}>#{submitResult.rank}</span>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ color: '#8888ff', fontSize: '20px', fontWeight: 'bold', marginBottom: '10px' }}>
                    Score Submitted!
                  </div>
                  <div style={{ color: 'white', fontSize: '18px' }}>
                    Your Rank: <span style={{ color: '#ffaa00', fontWeight: 'bold' }}>#{submitResult.rank}</span>
                    <span style={{ color: '#888', fontSize: '14px', marginLeft: '10px' }}>
                      out of {submitResult.totalScores.toLocaleString()}
                    </span>
                  </div>
                  <div style={{ color: '#aaa', fontSize: '14px', marginTop: '10px' }}>
                    Top 50 needed to appear on leaderboard
                  </div>
                </>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
              <button
                onClick={onSkip}
                style={{
                  flex: 1,
                  padding: '15px',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: 'white',
                  background: '#666',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                }}
              >
                Main Menu
              </button>
            </div>

            <button
              onClick={onTryAgain}
              style={{
                width: '100%',
                padding: '15px',
                fontSize: '18px',
                fontWeight: 'bold',
                color: '#000',
                background: '#00ffff',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
              }}
            >
              Try Again
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              value={playerName}
              onChange={(e) => {
                setPlayerName(e.target.value);
                setError('');
              }}
              placeholder="Enter your name"
              maxLength={20}
              style={{
                width: '100%',
                padding: '15px',
                fontSize: '18px',
                borderRadius: '10px',
                border: error ? '2px solid #ff0000' : '2px solid #ffaa00',
                background: 'rgba(255, 255, 255, 0.1)',
                color: 'white',
                marginBottom: error ? '10px' : '20px',
                boxSizing: 'border-box',
              }}
              autoFocus
              disabled={isSubmitting}
            />

            {error && (
              <div
                style={{
                  color: '#ff4444',
                  fontSize: '14px',
                  marginBottom: '20px',
                  textAlign: 'center',
                }}
              >
                {error}
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
              <button
                type="submit"
                disabled={!playerName.trim() || isSubmitting}
                style={{
                  flex: 1,
                  padding: '15px',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: 'white',
                  background: playerName.trim() && !isSubmitting ? '#ffaa00' : '#666',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: playerName.trim() && !isSubmitting ? 'pointer' : 'not-allowed',
                }}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Score'}
              </button>
              <button
                type="button"
                onClick={onSkip}
                disabled={isSubmitting}
                style={{
                  flex: 1,
                  padding: '15px',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: 'white',
                  background: '#666',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                }}
              >
                Main Menu
              </button>
            </div>

            <button
              type="button"
              onClick={onTryAgain}
              disabled={isSubmitting}
              style={{
                width: '100%',
                padding: '15px',
                fontSize: '18px',
                fontWeight: 'bold',
                color: '#000',
                background: '#00ffff',
                border: 'none',
                borderRadius: '10px',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
              }}
            >
              Try Again
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
