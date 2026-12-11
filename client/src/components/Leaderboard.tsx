import { useEffect, useState } from 'react';

interface LeaderboardEntry {
  id: number;
  playerName: string;
  score: number;
  wave: number;
  createdAt: string;
}

interface PersonalBest {
  score: number;
  rank: number;
}

interface LeaderboardProps {
  onClose: () => void;
  playerName?: string;
}

export function Leaderboard({ onClose, playerName }: LeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [personalBest, setPersonalBest] = useState<PersonalBest | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/leaderboard?limit=50').then(res => res.ok ? res.json() : []),
      playerName 
        ? fetch(`/api/leaderboard/personal-best/${encodeURIComponent(playerName)}`).then(res => res.ok ? res.json() : null)
        : Promise.resolve(null)
    ])
      .then(([leaderboardData, personalBestData]) => {
        setEntries(Array.isArray(leaderboardData) ? leaderboardData : []);
        setPersonalBest(personalBestData);
        setLoading(false);
      })
      .catch(() => {
        setEntries([]);
        setLoading(false);
      });
  }, [playerName]);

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
      onClick={onClose}
    >
      <div
        style={{
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
          padding: '40px',
          borderRadius: '20px',
          maxWidth: '600px',
          width: '90%',
          maxHeight: '80vh',
          overflow: 'auto',
          border: '3px solid #ffaa00',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          style={{
            color: '#ffaa00',
            textAlign: 'center',
            marginBottom: '20px',
            fontSize: '36px',
            fontFamily: 'Arial, sans-serif',
          }}
        >
          Global Leaderboard
        </h2>

        {personalBest && (
          <div
            style={{
              background: 'linear-gradient(135deg, #2a4a2e 0%, #1a3a1e 100%)',
              padding: '15px 20px',
              marginBottom: '20px',
              borderRadius: '10px',
              border: '2px solid #00ff88',
              textAlign: 'center',
            }}
          >
            <div style={{ color: '#00ff88', fontSize: '14px', marginBottom: '5px' }}>
              Your Personal Best
            </div>
            <div style={{ color: 'white', fontSize: '22px', fontWeight: 'bold' }}>
              {personalBest.score.toLocaleString()} pts
              <span style={{ color: '#aaa', fontSize: '16px', marginLeft: '10px' }}>
                (Rank #{personalBest.rank})
              </span>
            </div>
          </div>
        )}

        {loading ? (
          <div style={{ color: 'white', textAlign: 'center', fontSize: '20px' }}>
            Loading...
          </div>
        ) : entries.length === 0 ? (
          <div style={{ color: 'white', textAlign: 'center', fontSize: '20px' }}>
            No scores yet. Be the first!
          </div>
        ) : (
          <div>
            <div style={{ color: '#888', fontSize: '14px', textAlign: 'center', marginBottom: '15px' }}>
              Top 50 Players
            </div>
            {entries.map((entry, index) => (
              <div
                key={entry.id}
                style={{
                  background: index < 3 ? 'rgba(255, 170, 0, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                  padding: '12px 16px',
                  marginBottom: '8px',
                  borderRadius: '10px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  border: index < 3 ? '2px solid #ffaa00' : '1px solid rgba(255, 255, 255, 0.2)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span
                    style={{
                      color: index === 0 ? '#ffd700' : index === 1 ? '#c0c0c0' : index === 2 ? '#cd7f32' : '#fff',
                      fontSize: '20px',
                      fontWeight: 'bold',
                      minWidth: '40px',
                    }}
                  >
                    {index === 0 ? '1st' : index === 1 ? '2nd' : index === 2 ? '3rd' : `${index + 1}.`}
                  </span>
                  <span style={{ color: 'white', fontSize: '16px' }}>
                    {entry.playerName}
                  </span>
                </div>
                <span style={{ color: '#ffaa00', fontSize: '18px', fontWeight: 'bold' }}>
                  {entry.score.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={onClose}
          style={{
            marginTop: '30px',
            width: '100%',
            padding: '15px',
            fontSize: '20px',
            fontWeight: 'bold',
            color: 'white',
            background: '#ffaa00',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}
