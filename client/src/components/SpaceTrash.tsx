import { useEffect, useRef, useState } from 'react';
import { GameUI } from './GameUI';
import { ScoreSubmit } from './ScoreSubmit';
import { Leaderboard } from './Leaderboard';
import { MainMenu } from './MainMenu';
import { Celebration10k } from './Celebration10k';
import { getLocalStorage, setLocalStorage } from '@/lib/utils';
import { useAudio } from '@/lib/stores/useAudio';

interface Truck {
  x: number;
  y: number;
  size: number;
  prevX?: number;
}

interface Debris {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  color: string;
  trashType?: 'bottle' | 'bag' | 'can';
  rotation?: number;
  rotationSpeed?: number;
  spawnTime?: number;
  bobOffset?: number;
  spawnGlow?: number;
  wobbleOffset?: number;
  wobbleSpeed?: number;
}

interface Meteor {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  color: string;
  isBoss?: boolean;
  health?: number;
  spaceType?: 'meteor' | 'comet';
  rotation?: number;
  rotationSpeed?: number;
  rockShape?: number[];
  spawnGlow?: number;
  tailHistory?: { x: number; y: number }[];
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface ExplosionParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  type: 'fire' | 'shard' | 'shockwave' | 'truck';
  rotation?: number;
  rotationSpeed?: number;
  width?: number;
  height?: number;
}

type PowerUpType = 'shield' | 'speed' | 'magnet' | 'emp';

interface PowerUp {
  x: number;
  y: number;
  size: number;
  type: PowerUpType;
  vx: number;
  vy: number;
  isSatellite?: boolean;
  isFlyingSaucer?: boolean;
  satelliteRotation?: number;
  saucerRotation?: number;
  spawnGlow?: number;
}

interface ActivePowerUp {
  type: PowerUpType;
  duration: number;
}

interface OrbitingSatellite {
  angle: number;
  orbitRadius: number;
  duration: number;
  rotation: number;
  isDeparting: boolean;
  departX: number;
  departY: number;
  departVx: number;
  departVy: number;
  trail: { x: number; y: number; alpha: number }[];
}

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

const SPACE_FACTS = [
  "35,150 tracked objects orbit Earth—75% junk!",
  "Blueberry-sized debris hits like an anvil at 17,500 mph.",
  "9,300 tonnes of hardware in orbit—500K+ pieces >1cm.",
  "A golf ball from the Moon orbits us—lost by Alan Shepard!",
  "2009 satellite crash created 2,300+ trackable pieces.",
  "Kosmos-1275 rocket body leaked fuel, creating 500+ droplets.",
  "Envisat satellite: 7.5 tons of dead tech, biggest debris risk.",
  "Starlink satellites: 6,000+ launched, some collide in tests.",
  "FCR-3 tool bag lost in 2023—now fastest debris at 17,500 mph.",
  "1961: First debris from Sputnik reentry—space junk began.",
  "ISS dodges debris 1-2 times/year—auto maneuvers.",
  "Micrometeoroids punch holes in solar panels at Mach 70.",
  "China's 2007 ASAT test: 3,000+ pieces >10cm.",
  "Upper stages like Zenit-2: 500+ defunct rockets orbiting.",
  "Battery from 1997 shuttle mission still tumbling.",
  "Intelsat 804: Dead satellite, collision risk since 2000.",
  "Paint flecks from rockets: Smallest tracked debris.",
  "Defunct GEO sats: 1,000+ silent hulks at 36,000 km.",
  "SL-8 rocket: Largest debris cloud from 1970s launches.",
  "Future: 100,000s new pieces from mega-constellations."
];

const ROAST_MESSAGES = [
  "Trash collector? You just became the trash heap!",
  "Failed the one job: Not turning into space confetti!",
  "Your truck: Proof bad parking causes explosions.",
  "Collecting trash? You collected a L instead!",
  "Steering skills: Worse than a drunk asteroid.",
  "Your driving: NASA's new warning video.",
  "Piloted like you were dodging your own shadow.",
  "Truck went boom, career went bust.",
  "Space roads have fewer potholes than your skills!",
  "Drove so bad, even debris feels sorry for you!",
  "Trash duty? You just trashed your career!",
  "Job review: Exploded on first shift!",
  "Your truck: Now a meteor shower of mistakes!",
  "Drove like you were allergic to surviving!",
  "Job hazard: Becoming space debris yourself!",
  "Collected failure at light speed!",
  "Piloted like a shopping cart in zero-G!",
  "Trash expert? Expert at self-destruct!",
  "Turned hauler into hazard!",
  "Your truck: Exploded faster than your career!",
  "Trash collection? More like crash collection!",
  "Your truck took a cosmic detour!",
  "Garbage hauler's new hobby: Fireworks!",
  "Steering lesson: Meteors aren't optional!",
  "You really aced that explosion part!",
  "Drove like a moon rover with bad GPS!",
  "Trash run? More like crash run!",
  "Your truck joined the debris party!"
];

const EMP_FACTS = [
  "Starfish Prime EMP: Nuke test blacked out Hawaii 900 miles away!",
  "Lost glove from 1965 spacewalk: Still orbiting Earth!",
  "One nuke EMP fries electronics over an entire continent!",
  "34,000 tracked trash pieces circling our planet!",
  "Carrington solar EMP (1859): Sparks flew from telegraphs!",
  "Russia's ASAT test: 1,500 new debris chunks!",
  "EMP pulse: Chips toast in billionths of a second!",
  "9,000 tons of dead sats orbiting silently!",
  "Truck-sized non-nuke EMP: Fries drone swarms!",
  "Shuttle battery: Tumbling 25+ years later!",
  "Chicken wire Faraday cage blocks EMP!",
  "Iridium crash (2009): 2,000+ new debris!",
  "High-altitude EMP: Lights out for states!",
  "Rocket paint flecks: Deadly at 17k mph!",
  "Soviet K EMP: Fried 360 miles of lines!",
  "ISS dodges trash 1-2 times monthly!",
  "E1 EMP: Fastest killer of gadgets!",
  "Blueberry sized debris: Hits like a grenade!",
  "CHAMP missile: Airplane-launched EMP weapon—no boom needed!",
  "Phones survive EMP if powered off or Faraday-bagged!",
  "EMP from a nuke can disable cars 3 miles away!",
  "Protect your phone with an aluminum foil Faraday pouch!",
  "Lightning strikes generate local EMP effects!",
  "Gamma rays ionize air to create nuclear EMP!",
  "EMP charges air but spares humans completely!",
  "Gamma rays from nukes pull electrons for EMP bursts!",
  "EMP fries chips without touching them!",
  "1958 high-altitude tests: EMP 1000x stronger than ground bursts!"
];

export function SpaceTrash() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [truckSize, setTruckSize] = useState(20);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [currentFact, setCurrentFact] = useState('');
  const [showFact, setShowFact] = useState(false);
  const [isRoast, setIsRoast] = useState(false);
  const [activePowerUps, setActivePowerUps] = useState<ActivePowerUp[]>([]);
  const [currentWave, setCurrentWave] = useState(1);
  const [showWaveAnnouncement, setShowWaveAnnouncement] = useState(false);
  const [showScoreSubmit, setShowScoreSubmit] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [showMenu, setShowMenu] = useState(true);
  const [empFactPopup, setEmpFactPopup] = useState('');
  const [showEmpFact, setShowEmpFact] = useState(false);
  const [showScoreSubmitDelay, setShowScoreSubmitDelay] = useState(false);
  const [gameTime, setGameTime] = useState(0);
  const [roastMessage, setRoastMessage] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const [showIntroVideo, setShowIntroVideo] = useState(true);
  const [showIntroCredit, setShowIntroCredit] = useState(false);
  const [introFading, setIntroFading] = useState(false);
  const [showTransitionVideo, setShowTransitionVideo] = useState(false);
  const [livesRemaining, setLivesRemaining] = useState(3);
  const [isRespawning, setIsRespawning] = useState(false);
  const [show10kCelebration, setShow10kCelebration] = useState(false);
  const [show5kCelebration, setShow5kCelebration] = useState(false);
  const [showMaxPowerVideo, setShowMaxPowerVideo] = useState(false);
  const [ten10kTriggered, setTen10kTriggered] = useState(false);
  const [five5kTriggered, setFive5kTriggered] = useState(false);
  const [showMeteorImpactVideo, setShowMeteorImpactVideo] = useState(false);
  const [showMeteorSkipText, setShowMeteorSkipText] = useState(false);
  const [showStoryIntro, setShowStoryIntro] = useState(false);
  const [storyPhase, setStoryPhase] = useState(0);
  const [storyText, setStoryText] = useState('');
  const [storyFading, setStoryFading] = useState(false);
  const [showIntroSkipText, setShowIntroSkipText] = useState(false);
  const [showExitStory, setShowExitStory] = useState(false);
  const [exitStoryPhase, setExitStoryPhase] = useState(0);
  const [exitStoryText, setExitStoryText] = useState('');
  const [exitStoryFading, setExitStoryFading] = useState(false);
  const introShownRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const maxPowerVideoRef = useRef<HTMLVideoElement>(null);
  const transitionVideoRef = useRef<HTMLVideoElement>(null);
  const meteorImpactVideoRef = useRef<HTMLVideoElement>(null);
  const lastPlayerNameRef = useRef<string>('');
  const INITIAL_LIVES = 3;
  const MAX_LIVES = 5;
  
  const { playHit, playSuccess, isMuted, toggleMute, setMagnetHumSound, playMagnetHum, stopMagnetHum } = useAudio();
  
  interface TrashParticle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    size: number;
    color: string;
  }

  const gameStateRef = useRef({
    truck: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2, size: 20 } as Truck,
    debris: [] as Debris[],
    meteors: [] as Meteor[],
    particles: [] as Particle[],
    powerUps: [] as PowerUp[],
    activePowerUps: [] as ActivePowerUp[],
    score: 0,
    nextFactIndex: 0,
    gameOver: false,
    animationId: 0,
    gameTime: 0,
    difficultyLevel: 1,
    currentWave: 1,
    bossSpawned: false,
    waveKillCount: 0,
    wheelRotation: 0,
    trashParticles: [] as TrashParticle[],
    isCollecting: false,
    collectTimer: 0,
    orbitingSatellites: [] as OrbitingSatellite[],
    empCharges: 0,
    empBlastActive: false,
    empBlastRadius: 0,
    empBlastMaxRadius: 600,
    empRecoveryTimer: 0,
    empSpawnedAt500: false,
    lastEmpSpawnScore: 0,
    magnetSpawnedAt4000: false,
    explosionParticles: [] as ExplosionParticle[],
    explosionActive: false,
    explosionStartTime: 0,
    magnetMultiplier: 1.0,
    magnetActivationCount: 0,
    livesRemaining: 3,
    isRespawning: false,
    tenKShown: false,
    fiveKShown: false,
    maxPowerTriggeredThisLife: false,
    maxPowerClearTimer: 0,
  });

  const starsRef = useRef<{ x: number; y: number; size: number; brightness: number; twinkleSpeed: number; twinkleOffset: number }[]>([]);
  const nebulaRef = useRef<{ x: number; y: number; rx: number; ry: number; color: string; alpha: number; rotation: number }[]>([]);
  
  // Parallax background layers
  const parallaxStarsRef = useRef<{ x: number; y: number; size: number; brightness: number; twinkleSpeed: number; twinkleOffset: number }[]>([]);
  const parallaxNebulaRef = useRef<{ x: number; y: number; rx: number; ry: number; color: string; alpha: number; rotation: number }[]>([]);
  const parallaxGalaxiesRef = useRef<{ x: number; y: number; size: number; color: string }[]>([]);
  const scrollOffsetRef = useRef(0);
  const isPausedRef = useRef(false);
  const truckImageRef = useRef<HTMLImageElement | null>(null);
  const [truckImageLoaded, setTruckImageLoaded] = useState(false);
  
  // Shuffled fact arrays for cycling without repetition
  const empFactShuffleRef = useRef<string[]>([]);
  const empFactIndexRef = useRef(0);
  const spaceFactShuffleRef = useRef<string[]>([]);
  const spaceFactIndexRef = useRef(0);
  
  // Initialize shuffled arrays if empty
  if (empFactShuffleRef.current.length === 0) {
    empFactShuffleRef.current = [...EMP_FACTS].sort(() => Math.random() - 0.5);
  }
  if (spaceFactShuffleRef.current.length === 0) {
    spaceFactShuffleRef.current = [...SPACE_FACTS].sort(() => Math.random() - 0.5);
  }
  
  if (starsRef.current.length === 0) {
    for (let i = 0; i < 200; i++) {
      starsRef.current.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        size: Math.random() < 0.75 ? 0.8 : (Math.random() < 0.9 ? 1.2 : 1.8),
        brightness: 0.2 + Math.random() * 0.8,
        twinkleSpeed: 0.3 + Math.random() * 1.5,
        twinkleOffset: Math.random() * Math.PI * 2,
      });
    }
  }
  
  if (nebulaRef.current.length === 0) {
    const nebulaColors = [
      'rgba(80, 40, 120, 0.15)',
      'rgba(40, 60, 100, 0.12)',
      'rgba(100, 50, 80, 0.1)',
      'rgba(50, 80, 100, 0.08)',
      'rgba(70, 30, 90, 0.12)',
    ];
    for (let i = 0; i < 8; i++) {
      nebulaRef.current.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        rx: 80 + Math.random() * 200,
        ry: 60 + Math.random() * 150,
        color: nebulaColors[Math.floor(Math.random() * nebulaColors.length)],
        alpha: 0.05 + Math.random() * 0.1,
        rotation: Math.random() * Math.PI * 2,
      });
    }
  }

  // Initialize parallax layers - 200+ deep stars
  if (parallaxStarsRef.current.length === 0) {
    for (let i = 0; i < 250; i++) {
      parallaxStarsRef.current.push({
        x: Math.random() * (CANVAS_WIDTH * 2),
        y: Math.random() * CANVAS_HEIGHT,
        size: Math.random() < 0.8 ? 0.5 : (Math.random() < 0.95 ? 0.8 : 1.2),
        brightness: 0.3 + Math.random() * 0.7,
        twinkleSpeed: 0.4 + Math.random() * 1.2,
        twinkleOffset: Math.random() * Math.PI * 2,
      });
    }
  }

  // Initialize parallax nebula - 5-8 clouds wrapping
  if (parallaxNebulaRef.current.length === 0) {
    const parallaxNebulaColors = [
      'rgba(80, 40, 120, 0.08)',
      'rgba(40, 100, 140, 0.07)',
      'rgba(120, 60, 100, 0.06)',
      'rgba(60, 90, 120, 0.07)',
      'rgba(100, 50, 120, 0.06)',
    ];
    for (let i = 0; i < 6; i++) {
      parallaxNebulaRef.current.push({
        x: Math.random() * (CANVAS_WIDTH * 2),
        y: Math.random() * CANVAS_HEIGHT,
        rx: 120 + Math.random() * 250,
        ry: 80 + Math.random() * 180,
        color: parallaxNebulaColors[Math.floor(Math.random() * parallaxNebulaColors.length)],
        alpha: 0.03 + Math.random() * 0.06,
        rotation: Math.random() * Math.PI * 2,
      });
    }
  }

  // Initialize parallax galaxies - faint spirals for depth
  if (parallaxGalaxiesRef.current.length === 0) {
    for (let i = 0; i < 8; i++) {
      parallaxGalaxiesRef.current.push({
        x: Math.random() * (CANVAS_WIDTH * 2),
        y: Math.random() * CANVAS_HEIGHT,
        size: 20 + Math.random() * 80,
        color: `rgba(${150 + Math.random() * 50}, ${100 + Math.random() * 80}, ${200 + Math.random() * 55}, ${0.04 + Math.random() * 0.04})`,
      });
    }
  }

  useEffect(() => {
    const savedHighScore = getLocalStorage('spaceTrashHigh') || 0;
    setHighScore(savedHighScore);
  }, []);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      truckImageRef.current = img;
      setTruckImageLoaded(true);
    };
    img.onerror = () => {
      console.log('Truck image failed to load, using fallback drawing');
      setTruckImageLoaded(false);
    };
    img.src = '/images/MasterTruckSprite.png';
  }, []);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'e' && gameStarted && !gameStateRef.current.gameOver) {
        activateEMP();
      }
      if (e.code === 'Space' && gameStarted && !gameStateRef.current.gameOver) {
        e.preventDefault();
        setIsPaused(prev => !prev);
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameStarted]);

  useEffect(() => {
    if (showScoreSubmitDelay) {
      const timer = setTimeout(() => {
        setShowScoreSubmit(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showScoreSubmitDelay]);

  useEffect(() => {
    if (showMeteorImpactVideo) {
      setShowMeteorSkipText(false);
      const timer = setTimeout(() => {
        setShowMeteorSkipText(true);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showMeteorImpactVideo]);

  const checkCollision = (a: { x: number; y: number; size: number }, b: { x: number; y: number; size: number }) => {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy) < a.size + b.size;
  };

  const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

  const spawnTruckExplosion = (x: number, y: number) => {
    const state = gameStateRef.current;
    state.explosionActive = true;
    state.explosionStartTime = Date.now();
    
    // Spawn glowing orange/yellow particles at center that fade over 1 second (60 frames)
    // Reduce by 20% on mobile for performance
    const fireParticleCount = isMobileDevice ? 32 : 40;
    for (let i = 0; i < fireParticleCount; i++) {
      const angle = (Math.random() * Math.PI * 2);
      const speed = 2 + Math.random() * 5;
      
      state.explosionParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 60,
        maxLife: 60,
        size: 3 + Math.random() * 4,
        color: ['#ffaa00', '#ff9900', '#ff8800', '#ffbb00'][Math.floor(Math.random() * 4)],
        type: 'fire',
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.2,
      });
    }

    // Spawn 30-40 dramatic truck debris pieces flying outward from center
    // Reduce by 20% on mobile for performance
    const debrisParticleCount = isMobileDevice ? 29 : 36;
    for (let i = 0; i < debrisParticleCount; i++) {
      // Random angle for radial blast
      const angle = (Math.random() * Math.PI * 2);
      
      // All pieces start at truck center
      const pieceX = x;
      const pieceY = y;
      
      // Velocity radiates outward in all directions
      const velocityMagnitude = 25 + Math.random() * 25;
      const vx = Math.cos(angle) * velocityMagnitude;
      const vy = Math.sin(angle) * velocityMagnitude;
      
      state.explosionParticles.push({
        x: pieceX,
        y: pieceY,
        vx,
        vy,
        life: 120,
        maxLife: 120,
        size: 1,
        color: ['#888888', '#777777', '#999999', '#666666', '#aaaaaa'][Math.floor(Math.random() * 5)],
        type: 'truck',
        width: 5 + Math.random() * 15,
        height: 5 + Math.random() * 15,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.2,
      });
    }
    
    // Shockwave (special particle)
    state.explosionParticles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      life: 120,
      maxLife: 120,
      size: 1,
      color: '#00ffff',
      type: 'shockwave',
    });
  };

  const addParticles = (x: number, y: number, color: string, count = 10) => {
    // Reduce particle count by 20% on mobile for performance
    const adjustedCount = isMobileDevice ? Math.floor(count * 0.8) : count;
    for (let i = 0; i < adjustedCount; i++) {
      gameStateRef.current.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 30,
        color,
      });
    }
  };

  const addTrashParticles = () => {
    const state = gameStateRef.current;
    if (!state.trashParticles) state.trashParticles = [];
    const truck = state.truck;
    const scale = truck.size / 20;
    
    // Reduce particle count by 20% on mobile for performance
    const particleCount = isMobileDevice ? 2 : 3;
    for (let i = 0; i < particleCount; i++) {
      state.trashParticles.push({
        x: truck.x + (Math.random() - 0.5) * 10 * scale,
        y: truck.y - truck.size * 0.3,
        vx: (Math.random() - 0.5) * 2,
        vy: -Math.random() * 3 - 1,
        life: 20 + Math.random() * 10,
        size: 2 + Math.random() * 3,
        color: ['#888888', '#666666', '#aaaaaa', '#775533'][Math.floor(Math.random() * 4)],
      });
    }
  };

  const drawSpaceDumpTruck = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, hasSpeed: boolean, hasShield: boolean) => {
    const state = gameStateRef.current;
    const scale = size / 20;
    const time = state.gameTime;
    
    ctx.save();
    ctx.translate(x, y);
    
    // If truck PNG image is loaded, draw it with thrusters
    if (truckImageLoaded && truckImageRef.current) {
      const imgSize = size * 2;
      const exhaustFlicker = Math.sin(time * 0.5) * 0.5 + 0.5;
      const flameWobble = Math.sin(time * 0.8) * 0.15;
      const flameWobble2 = Math.cos(time * 0.6) * 0.1;
      
      const thrusterPositions = [
        { x: -imgSize * 0.35, y: imgSize * 0.10 },
        { x: -imgSize * 0.45, y: imgSize * 0.10 },
      ];
      
      thrusterPositions.forEach((thruster, idx) => {
        // Base length with speed boost
        let baseLenMultiplier = hasSpeed ? 1.8 : 1;
        
        // Dynamic tail length based on horizontal movement (vx)
        const truck = state.truck;
        const vx = (truck.x || 0) - (truck.prevX || truck.x || 0);
        
        if (vx > 2) {
          // Moving right: longer tail (20-30% extra) + brighter
          baseLenMultiplier *= 1.25;
        } else if (vx < -2) {
          // Moving left: shorter tail (30-50% reduction) + dimmer
          baseLenMultiplier *= 0.6;
        }
        // vx ≈ 0: use normal baseLenMultiplier
        
        const baseLen = 25 * scale * baseLenMultiplier;
        
        // Flickering noise for realistic turbulence
        const flicker1 = Math.sin(time * 5.2 + idx * 1.3) * 0.5 + 0.5;
        const flicker2 = Math.sin(time * 7.1 + idx * 0.7) * 0.5 + 0.5;
        const flicker3 = Math.sin(time * 3.8 + idx * 1.9) * 0.5 + 0.5;
        const turbulence = (flicker1 + flicker2 + flicker3) / 3;
        
        // Adjust intensity based on tail length multiplier (vx)
        let intensityBase = 0.6 + turbulence * 0.4;
        if (vx > 2) {
          intensityBase *= 1.15; // Brighter when accelerating right
        } else if (vx < -2) {
          intensityBase *= 0.75; // Dimmer when going left
        }
        const intensity = intensityBase;
        
        // Realistic plasma thruster with bluish tones
        const flameTaper = 0.4;
        const flameWide = 3.5 * scale;
        const flameNarrow = flameWide * flameTaper;
        
        // Outer faint cyan aura (diffuse outer glow)
        const outerAura = ctx.createLinearGradient(thruster.x, thruster.y, thruster.x - baseLen * 1.3, thruster.y);
        outerAura.addColorStop(0, `rgba(0, 180, 220, ${0.15 * intensity})`);
        outerAura.addColorStop(0.4, `rgba(0, 100, 180, ${0.1 * intensity})`);
        outerAura.addColorStop(1, 'rgba(0, 50, 120, 0)');
        
        ctx.fillStyle = outerAura;
        ctx.beginPath();
        ctx.moveTo(thruster.x, thruster.y - flameWide * 1.1);
        ctx.lineTo(thruster.x, thruster.y + flameWide * 1.1);
        ctx.lineTo(thruster.x - baseLen * 1.3, thruster.y + flameNarrow * 1.1);
        ctx.lineTo(thruster.x - baseLen * 1.3, thruster.y - flameNarrow * 1.1);
        ctx.closePath();
        ctx.fill();
        
        // Primary bright cyan plasma flame
        const primaryFlame = ctx.createLinearGradient(thruster.x, thruster.y, thruster.x - baseLen * 0.95, thruster.y);
        primaryFlame.addColorStop(0, `rgba(100, 220, 255, ${0.9 * intensity})`);
        primaryFlame.addColorStop(0.25, `rgba(50, 200, 255, ${0.85 * intensity})`);
        primaryFlame.addColorStop(0.6, `rgba(0, 150, 220, ${0.5 * intensity})`);
        primaryFlame.addColorStop(1, 'rgba(0, 100, 180, 0)');
        
        ctx.fillStyle = primaryFlame;
        ctx.beginPath();
        ctx.moveTo(thruster.x, thruster.y - flameWide * 0.85);
        ctx.lineTo(thruster.x, thruster.y + flameWide * 0.85);
        ctx.lineTo(thruster.x - baseLen * 0.95, thruster.y + flameNarrow * 0.65);
        ctx.lineTo(thruster.x - baseLen * 0.95, thruster.y - flameNarrow * 0.65);
        ctx.closePath();
        ctx.fill();
        
        // Intense bright core (electric cyan-white)
        const coreFlame = ctx.createLinearGradient(thruster.x, thruster.y, thruster.x - baseLen * 0.5, thruster.y);
        coreFlame.addColorStop(0, `rgba(200, 240, 255, ${0.95 * intensity})`);
        coreFlame.addColorStop(0.2, `rgba(100, 230, 255, ${0.9 * intensity})`);
        coreFlame.addColorStop(0.5, `rgba(50, 200, 255, ${0.6 * intensity})`);
        coreFlame.addColorStop(1, 'rgba(0, 150, 220, 0)');
        
        ctx.fillStyle = coreFlame;
        ctx.beginPath();
        ctx.moveTo(thruster.x, thruster.y - flameWide * 0.45);
        ctx.lineTo(thruster.x, thruster.y + flameWide * 0.45);
        ctx.lineTo(thruster.x - baseLen * 0.5, thruster.y + flameNarrow * 0.15);
        ctx.lineTo(thruster.x - baseLen * 0.5, thruster.y - flameNarrow * 0.15);
        ctx.closePath();
        ctx.fill();
        
        // Flickering exhaust particles trailing behind
        // Adjust particle count based on tail length
        let particleCount = 8;
        if (vx > 0.5) {
          particleCount = 10; // More particles when tail is longer
        } else if (vx < -0.5) {
          particleCount = 5; // Fewer particles when tail is shorter
        }
        
        for (let p = 0; p < particleCount; p++) {
          const particleFlicker = Math.sin(time * 4.5 + p * 0.8 + idx) * 0.5 + 0.5;
          const particleX = thruster.x - baseLen * (0.8 + p * 0.15);
          const particleY = thruster.y + (Math.sin(time * 3 + p * 0.3) * flameWide * 0.3);
          const particleSize = Math.max(0.3, (1 - p / particleCount) * 2 * scale * particleFlicker);
          const particleAlpha = (1 - p / particleCount) * 0.4 * intensity;
          
          // Electric cyan particles with glow effect
          const particleColor = p < particleCount * 0.4 
            ? `rgba(150, 230, 255, ${particleAlpha})` // Bright cyan core
            : `rgba(50, 180, 220, ${particleAlpha * 0.7})`; // Fading cyan
          
          ctx.shadowColor = 'rgba(100, 220, 255, 0.5)';
          ctx.shadowBlur = 3;
          ctx.fillStyle = particleColor;
          ctx.beginPath();
          ctx.arc(particleX, particleY, particleSize, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
        }
        
        // Nozzle with glow
        ctx.shadowColor = '#00aaff';
        ctx.shadowBlur = 15 + intensity * 10;
        
        ctx.fillStyle = '#1a1a2e';
        ctx.beginPath();
        ctx.ellipse(thruster.x + 1.5 * scale, thruster.y, 3.2 * scale, 4.2 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = `rgba(0, 170, 255, ${0.6 * intensity})`;
        ctx.lineWidth = 1.2 * scale;
        ctx.beginPath();
        ctx.ellipse(thruster.x + 1.5 * scale, thruster.y, 3.2 * scale, 4.2 * scale, 0, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
      });
      
      // Draw the truck image with glow only when magnet is active
      if (hasActivePowerUp('magnet')) {
        ctx.shadowColor = '#00aaff';
        ctx.shadowBlur = 15;
      }
      ctx.drawImage(
        truckImageRef.current,
        -imgSize / 2,
        -imgSize / 2,
        imgSize,
        imgSize
      );
      
      ctx.restore();
      return;
    }
    
    // Fallback to drawn truck if image not loaded
    const engineGlow = Math.sin(time * 0.2) * 0.3 + 0.7;
    const exhaustFlicker = Math.sin(time * 0.5) * 0.5 + 0.5;
    const thrusterPulse = Math.sin(time * 0.3) * 0.2 + 0.8;
    
    // EXHAUST TRAIL - long dissipating trail behind truck
    for (let t = 0; t < 8; t++) {
      const trailX = -size * 1.5 - t * 12 * scale;
      const trailY = size * 0.2 + Math.sin(time * 0.3 + t * 0.5) * 3 * scale;
      const trailAlpha = (1 - t / 8) * 0.25;
      const trailSize = (8 - t) * 2 * scale;
      
      const trailGrad = ctx.createRadialGradient(trailX, trailY, 0, trailX, trailY, trailSize);
      trailGrad.addColorStop(0, hasSpeed ? `rgba(153, 102, 255, ${trailAlpha})` : `rgba(100, 180, 255, ${trailAlpha})`);
      trailGrad.addColorStop(0.5, hasSpeed ? `rgba(100, 60, 180, ${trailAlpha * 0.5})` : `rgba(50, 100, 180, ${trailAlpha * 0.5})`);
      trailGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = trailGrad;
      ctx.beginPath();
      ctx.arc(trailX, trailY, trailSize, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Main thruster exhaust - realistic plasma glow
    const thrusterColors = hasSpeed 
      ? ['#ffffff', '#ddbbff', '#aa77ff', '#7744dd', '#4422aa'] 
      : ['#ffffff', '#aaeeff', '#44aaff', '#0066dd', '#003388'];
    
    const thrusterPositions = [
      { x: -size * 1.15, y: size * 0.05, length: 17 },
      { x: -size * 1.15, y: size * 0.35, length: 17 },
    ];
    
    thrusterPositions.forEach((thruster, idx) => {
      const flameLen = (thruster.length + exhaustFlicker * 10) * scale * (hasSpeed ? 1.8 : 1);
      const flameWidth = 8 * scale;
      
      // Thruster nozzle - industrial metal with heat discoloration
      const nozzleGrad = ctx.createLinearGradient(thruster.x, thruster.y - flameWidth, thruster.x + 15 * scale, thruster.y + flameWidth);
      nozzleGrad.addColorStop(0, '#1a1a1a');
      nozzleGrad.addColorStop(0.2, '#3a3a3a');
      nozzleGrad.addColorStop(0.4, '#5a4a3a');
      nozzleGrad.addColorStop(0.6, '#4a3a2a');
      nozzleGrad.addColorStop(0.8, '#3a3a3a');
      nozzleGrad.addColorStop(1, '#1a1a1a');
      
      ctx.fillStyle = nozzleGrad;
      ctx.beginPath();
      ctx.moveTo(thruster.x + 12 * scale, thruster.y - flameWidth * 0.8);
      ctx.lineTo(thruster.x, thruster.y - flameWidth * 0.5);
      ctx.lineTo(thruster.x, thruster.y + flameWidth * 0.5);
      ctx.lineTo(thruster.x + 12 * scale, thruster.y + flameWidth * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#444';
      ctx.lineWidth = 1.5 * scale;
      ctx.stroke();
      
      // Heat glow around nozzle
      ctx.shadowColor = hasSpeed ? '#9966ff' : '#0088ff';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = hasSpeed ? 'rgba(153, 102, 255, 0.6)' : 'rgba(0, 136, 255, 0.6)';
      ctx.lineWidth = 2 * scale;
      ctx.stroke();
      ctx.shadowBlur = 0;
      
      // Plasma exhaust layers
      for (let i = thrusterColors.length - 1; i >= 0; i--) {
        const layerLen = flameLen * (1 - i * 0.12);
        const layerWidth = flameWidth * (1 - i * 0.1);
        const wobble = Math.sin(time * 0.8 + idx * 2 + i) * 2 * scale;
        
        ctx.fillStyle = thrusterColors[i];
        ctx.globalAlpha = 0.85 - i * 0.12;
        ctx.shadowColor = thrusterColors[0];
        ctx.shadowBlur = 20 - i * 3;
        
        ctx.beginPath();
        ctx.moveTo(thruster.x, thruster.y - layerWidth * 0.4);
        ctx.quadraticCurveTo(
          thruster.x - layerLen * 0.6, thruster.y + wobble,
          thruster.x - layerLen, thruster.y + wobble * 0.3
        );
        ctx.quadraticCurveTo(
          thruster.x - layerLen * 0.6, thruster.y + wobble,
          thruster.x, thruster.y + layerWidth * 0.4
        );
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      
      // Hot particle sparks
      for (let p = 0; p < 6; p++) {
        const sparkX = thruster.x - flameLen * (0.2 + Math.random() * 0.6);
        const sparkY = thruster.y + (Math.random() - 0.5) * flameWidth * 0.8;
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.4 + Math.random() * 0.6;
        ctx.beginPath();
        ctx.arc(sparkX, sparkY, (0.5 + Math.random() * 1.2) * scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
    
    // Main hull - weathered metallic blue/silver industrial spacecraft
    const hullGradient = ctx.createLinearGradient(-size, -size * 0.8, size, size * 0.6);
    hullGradient.addColorStop(0, '#1a2a3a');
    hullGradient.addColorStop(0.15, '#2a4a6a');
    hullGradient.addColorStop(0.35, '#4a7a9a');
    hullGradient.addColorStop(0.5, '#5a8aaa');
    hullGradient.addColorStop(0.65, '#4a7090');
    hullGradient.addColorStop(0.85, '#3a5a7a');
    hullGradient.addColorStop(1, '#1a2a3a');
    
    // Chassis/undercarriage with grime
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#0a0a0a';
    ctx.beginPath();
    ctx.roundRect(-size * 1.0, size * 0.3, size * 2.1, size * 0.25, 3 * scale);
    ctx.fill();
    
    // Undercarriage detail/grime
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = 'rgba(30, 25, 20, 0.8)';
    ctx.beginPath();
    ctx.roundRect(-size * 0.95, size * 0.32, size * 2.0, size * 0.08, 2 * scale);
    ctx.fill();
    
    // Wheels - large industrial truck wheels
    const wheelPositions = [
      { x: -size * 0.65, y: size * 0.5 },
      { x: -size * 0.25, y: size * 0.5 },
      { x: size * 0.25, y: size * 0.5 },
      { x: size * 0.8, y: size * 0.5 },
    ];
    
    wheelPositions.forEach((wheel, idx) => {
      const wheelRadius = size * 0.22;
      const wheelTime = time * 0.1 + idx;
      
      // Wheel shadow on ground
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.beginPath();
      ctx.ellipse(wheel.x, wheel.y + wheelRadius * 0.9, wheelRadius * 0.9, wheelRadius * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Outer tire - dark rubber
      const tireGrad = ctx.createRadialGradient(wheel.x - wheelRadius * 0.2, wheel.y - wheelRadius * 0.2, 0, wheel.x, wheel.y, wheelRadius);
      tireGrad.addColorStop(0, '#3a3a3a');
      tireGrad.addColorStop(0.6, '#1a1a1a');
      tireGrad.addColorStop(1, '#0a0a0a');
      
      ctx.fillStyle = tireGrad;
      ctx.shadowColor = '#000';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(wheel.x, wheel.y, wheelRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      
      // Tire tread pattern
      ctx.strokeStyle = '#2a2a2a';
      ctx.lineWidth = 1.5 * scale;
      for (let t = 0; t < 12; t++) {
        const angle = (t / 12) * Math.PI * 2 + wheelTime;
        const innerR = wheelRadius * 0.7;
        const outerR = wheelRadius * 0.95;
        ctx.beginPath();
        ctx.moveTo(wheel.x + Math.cos(angle) * innerR, wheel.y + Math.sin(angle) * innerR);
        ctx.lineTo(wheel.x + Math.cos(angle) * outerR, wheel.y + Math.sin(angle) * outerR);
        ctx.stroke();
      }
      
      // Inner wheel rim - metallic
      const rimGrad = ctx.createRadialGradient(wheel.x - wheelRadius * 0.1, wheel.y - wheelRadius * 0.1, 0, wheel.x, wheel.y, wheelRadius * 0.6);
      rimGrad.addColorStop(0, '#8a9aaa');
      rimGrad.addColorStop(0.4, '#5a6a7a');
      rimGrad.addColorStop(0.8, '#3a4a5a');
      rimGrad.addColorStop(1, '#2a3a4a');
      
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.arc(wheel.x, wheel.y, wheelRadius * 0.55, 0, Math.PI * 2);
      ctx.fill();
      
      // Rim spokes
      ctx.strokeStyle = '#4a5a6a';
      ctx.lineWidth = 2 * scale;
      for (let s = 0; s < 6; s++) {
        const angle = (s / 6) * Math.PI * 2 + wheelTime * 0.5;
        ctx.beginPath();
        ctx.moveTo(wheel.x + Math.cos(angle) * wheelRadius * 0.15, wheel.y + Math.sin(angle) * wheelRadius * 0.15);
        ctx.lineTo(wheel.x + Math.cos(angle) * wheelRadius * 0.48, wheel.y + Math.sin(angle) * wheelRadius * 0.48);
        ctx.stroke();
      }
      
      // Center hub cap
      const hubGrad = ctx.createRadialGradient(wheel.x - wheelRadius * 0.05, wheel.y - wheelRadius * 0.05, 0, wheel.x, wheel.y, wheelRadius * 0.2);
      hubGrad.addColorStop(0, '#aabbcc');
      hubGrad.addColorStop(0.5, '#6a7a8a');
      hubGrad.addColorStop(1, '#4a5a6a');
      
      ctx.fillStyle = hubGrad;
      ctx.beginPath();
      ctx.arc(wheel.x, wheel.y, wheelRadius * 0.18, 0, Math.PI * 2);
      ctx.fill();
      
      // Hub bolt
      ctx.fillStyle = '#3a4a5a';
      ctx.beginPath();
      ctx.arc(wheel.x, wheel.y, wheelRadius * 0.08, 0, Math.PI * 2);
      ctx.fill();
    });
    
    // Wheel well covers / fenders
    ctx.fillStyle = '#2a4a6a';
    wheelPositions.forEach((wheel) => {
      ctx.beginPath();
      ctx.arc(wheel.x, wheel.y - size * 0.08, size * 0.28, Math.PI, Math.PI * 2);
      ctx.fill();
    });
    
    // Main body hull
    ctx.fillStyle = hullGradient;
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(-size * 0.95, size * 0.35);
    ctx.lineTo(-size * 0.95, -size * 0.15);
    ctx.lineTo(-size * 0.85, -size * 0.25);
    ctx.lineTo(size * 0.4, -size * 0.25);
    ctx.lineTo(size * 0.5, size * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // RUST PATCHES on hull (gritty weathering)
    const hullRustPatches = [
      { x: -size * 0.75, y: size * 0.1, r: size * 0.12 },
      { x: -size * 0.45, y: size * 0.25, r: size * 0.08 },
      { x: -size * 0.1, y: -size * 0.1, r: size * 0.1 },
      { x: size * 0.25, y: size * 0.15, r: size * 0.09 },
      { x: -size * 0.6, y: -size * 0.15, r: size * 0.06 },
    ];
    
    hullRustPatches.forEach(patch => {
      const rustGrad = ctx.createRadialGradient(patch.x, patch.y, 0, patch.x, patch.y, patch.r);
      rustGrad.addColorStop(0, 'rgba(120, 70, 40, 0.5)');
      rustGrad.addColorStop(0.4, 'rgba(90, 55, 35, 0.35)');
      rustGrad.addColorStop(0.7, 'rgba(70, 45, 30, 0.2)');
      rustGrad.addColorStop(1, 'rgba(50, 35, 25, 0)');
      ctx.fillStyle = rustGrad;
      ctx.beginPath();
      ctx.arc(patch.x, patch.y, patch.r, 0, Math.PI * 2);
      ctx.fill();
    });
    
    // DENT marks on hull
    ctx.fillStyle = 'rgba(15, 25, 35, 0.4)';
    ctx.beginPath();
    ctx.moveTo(-size * 0.55, size * 0.0);
    ctx.quadraticCurveTo(-size * 0.65, size * 0.12, -size * 0.5, size * 0.2);
    ctx.quadraticCurveTo(-size * 0.45, size * 0.08, -size * 0.55, size * 0.0);
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(size * 0.15, size * 0.05);
    ctx.quadraticCurveTo(size * 0.08, size * 0.18, size * 0.22, size * 0.25);
    ctx.quadraticCurveTo(size * 0.25, size * 0.12, size * 0.15, size * 0.05);
    ctx.fill();
    
    // Hull panel lines - deeper grooves
    ctx.strokeStyle = '#0a2040';
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.moveTo(-size * 0.7, -size * 0.22);
    ctx.lineTo(-size * 0.7, size * 0.32);
    ctx.moveTo(-size * 0.3, -size * 0.22);
    ctx.lineTo(-size * 0.3, size * 0.32);
    ctx.moveTo(size * 0.1, -size * 0.22);
    ctx.lineTo(size * 0.1, size * 0.32);
    ctx.stroke();
    
    // Panel highlight edges
    ctx.strokeStyle = 'rgba(120, 160, 200, 0.15)';
    ctx.lineWidth = 0.8 * scale;
    ctx.beginPath();
    ctx.moveTo(-size * 0.69, -size * 0.22);
    ctx.lineTo(-size * 0.69, size * 0.32);
    ctx.moveTo(-size * 0.29, -size * 0.22);
    ctx.lineTo(-size * 0.29, size * 0.32);
    ctx.moveTo(size * 0.11, -size * 0.22);
    ctx.lineTo(size * 0.11, size * 0.32);
    ctx.stroke();
    
    // Rivets on hull - more detailed
    const rivetPositions = [
      [-size * 0.85, -size * 0.1], [-size * 0.85, size * 0.2],
      [-size * 0.5, -size * 0.1], [-size * 0.5, size * 0.2],
      [-size * 0.15, -size * 0.1], [-size * 0.15, size * 0.2],
      [size * 0.2, -size * 0.1], [size * 0.2, size * 0.2],
      [-size * 0.85, size * 0.05], [-size * 0.5, size * 0.05],
      [-size * 0.15, size * 0.05], [size * 0.2, size * 0.05],
    ];
    
    rivetPositions.forEach(([rx, ry]) => {
      ctx.fillStyle = '#5a7a9a';
      ctx.shadowColor = '#000';
      ctx.shadowBlur = 2;
      ctx.beginPath();
      ctx.arc(rx, ry, 2.2 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#7a9aba';
      ctx.beginPath();
      ctx.arc(rx - 0.5 * scale, ry - 0.5 * scale, 1.2 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2a4a6a';
      ctx.beginPath();
      ctx.arc(rx + 0.3 * scale, ry + 0.3 * scale, 0.8 * scale, 0, Math.PI * 2);
      ctx.fill();
    });
    
    // Trash hopper - industrial container
    const hopperGradient = ctx.createLinearGradient(-size * 0.8, -size * 0.9, size * 0.3, -size * 0.2);
    hopperGradient.addColorStop(0, '#3a4a5a');
    hopperGradient.addColorStop(0.3, '#5a7a8a');
    hopperGradient.addColorStop(0.6, '#4a6a7a');
    hopperGradient.addColorStop(1, '#2a3a4a');
    
    ctx.fillStyle = hopperGradient;
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(-size * 0.8, -size * 0.25);
    ctx.lineTo(-size * 0.7, -size * 0.7);
    ctx.lineTo(size * 0.25, -size * 0.7);
    ctx.lineTo(size * 0.35, -size * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Hopper reinforcement struts
    ctx.strokeStyle = '#2a3a4a';
    ctx.lineWidth = 2 * scale;
    for (let i = 0; i < 3; i++) {
      const strutX = -size * 0.55 + i * size * 0.3;
      ctx.beginPath();
      ctx.moveTo(strutX, -size * 0.68);
      ctx.lineTo(strutX + size * 0.05, -size * 0.28);
      ctx.stroke();
    }
    
    // Trash in hopper - darker interior
    ctx.fillStyle = 'rgba(20, 25, 30, 0.8)';
    ctx.beginPath();
    ctx.moveTo(-size * 0.65, -size * 0.6);
    ctx.lineTo(size * 0.15, -size * 0.6);
    ctx.lineTo(size * 0.25, -size * 0.3);
    ctx.lineTo(-size * 0.7, -size * 0.3);
    ctx.closePath();
    ctx.fill();
    
    // Debris items in hopper
    const trashItems = [
      { x: -size * 0.4, y: -size * 0.42, type: 'satellite' },
      { x: -size * 0.1, y: -size * 0.45, type: 'panel' },
      { x: size * 0.1, y: -size * 0.4, type: 'debris' },
    ];
    
    trashItems.forEach((item, i) => {
      const bobY = item.y + Math.sin(time * 0.08 + i * 1.5) * 1.5;
      ctx.save();
      ctx.translate(item.x, bobY);
      ctx.rotate(Math.sin(time * 0.04 + i) * 0.08);
      
      if (item.type === 'satellite') {
        ctx.fillStyle = '#4a4a4a';
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 3;
        ctx.fillRect(-4 * scale, -2 * scale, 8 * scale, 4 * scale);
        ctx.fillStyle = '#2a5588';
        ctx.fillRect(-9 * scale, -1.5 * scale, 4 * scale, 3 * scale);
        ctx.fillRect(5 * scale, -1.5 * scale, 4 * scale, 3 * scale);
        ctx.shadowBlur = 0;
      } else if (item.type === 'panel') {
        ctx.fillStyle = '#1a4477';
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 2;
        ctx.fillRect(-5 * scale, -3 * scale, 10 * scale, 6 * scale);
        ctx.strokeStyle = '#0a2244';
        ctx.lineWidth = 0.5 * scale;
        ctx.strokeRect(-5 * scale, -3 * scale, 10 * scale, 6 * scale);
        // Grid lines
        ctx.strokeStyle = '#2a5588';
        ctx.beginPath();
        ctx.moveTo(-5 * scale, 0);
        ctx.lineTo(5 * scale, 0);
        ctx.moveTo(0, -3 * scale);
        ctx.lineTo(0, 3 * scale);
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = '#5a5a5a';
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 3 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.restore();
    });
    
    // Cockpit module
    const cabGradient = ctx.createLinearGradient(size * 0.4, -size * 0.6, size * 1.1, size * 0.4);
    cabGradient.addColorStop(0, '#2a4a6a');
    cabGradient.addColorStop(0.3, '#4a7a9a');
    cabGradient.addColorStop(0.6, '#3a6a8a');
    cabGradient.addColorStop(1, '#1a3a5a');
    
    ctx.fillStyle = cabGradient;
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size * 0.35);
    ctx.lineTo(size * 0.5, -size * 0.35);
    ctx.quadraticCurveTo(size * 0.55, -size * 0.55, size * 0.75, -size * 0.55);
    ctx.lineTo(size * 0.95, -size * 0.55);
    ctx.quadraticCurveTo(size * 1.1, -size * 0.55, size * 1.1, -size * 0.35);
    ctx.lineTo(size * 1.1, size * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Cab panel lines
    ctx.strokeStyle = '#1a3a5a';
    ctx.lineWidth = 1 * scale;
    ctx.beginPath();
    ctx.moveTo(size * 0.55, -size * 0.1);
    ctx.lineTo(size * 1.05, -size * 0.1);
    ctx.stroke();
    
    // Cab rivets
    [[size * 0.6, size * 0.2], [size * 1.0, size * 0.2], [size * 0.6, -size * 0.45], [size * 1.0, -size * 0.45]].forEach(([rx, ry]) => {
      ctx.fillStyle = '#6a8aaa';
      ctx.beginPath();
      ctx.arc(rx, ry, 1.5 * scale, 0, Math.PI * 2);
      ctx.fill();
    });
    
    // Cockpit window - reinforced glass
    const windowGradient = ctx.createLinearGradient(size * 0.58, -size * 0.48, size * 1.0, -size * 0.1);
    windowGradient.addColorStop(0, '#0a1520');
    windowGradient.addColorStop(0.3, '#152535');
    windowGradient.addColorStop(0.6, '#203545');
    windowGradient.addColorStop(1, '#0a1520');
    
    ctx.fillStyle = windowGradient;
    ctx.beginPath();
    ctx.moveTo(size * 0.58, -size * 0.3);
    ctx.lineTo(size * 0.65, -size * 0.48);
    ctx.lineTo(size * 0.95, -size * 0.48);
    ctx.quadraticCurveTo(size * 1.02, -size * 0.48, size * 1.02, -size * 0.38);
    ctx.lineTo(size * 1.02, -size * 0.05);
    ctx.lineTo(size * 0.58, -size * 0.05);
    ctx.closePath();
    ctx.fill();
    
    // Window frame
    ctx.strokeStyle = '#3a5a7a';
    ctx.lineWidth = 2 * scale;
    ctx.stroke();
    
    // Window glare
    ctx.strokeStyle = 'rgba(100, 180, 255, 0.3)';
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.moveTo(size * 0.62, -size * 0.4);
    ctx.lineTo(size * 0.9, -size * 0.4);
    ctx.stroke();
    
    // Interior glow (instruments)
    ctx.fillStyle = hasSpeed ? 'rgba(153, 102, 255, 0.15)' : 'rgba(100, 200, 255, 0.1)';
    ctx.fillRect(size * 0.6, -size * 0.25, size * 0.38, size * 0.15);
    
    // Status lights on cockpit
    ctx.fillStyle = '#00ff66';
    ctx.shadowColor = '#00ff66';
    ctx.shadowBlur = 6 * thrusterPulse;
    ctx.beginPath();
    ctx.arc(size * 1.05, -size * 0.5, 2 * scale, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = hasSpeed ? '#9966ff' : '#0088ff';
    ctx.shadowColor = hasSpeed ? '#9966ff' : '#0088ff';
    ctx.beginPath();
    ctx.arc(size * 1.05, -size * 0.38, 2 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Antenna
    ctx.strokeStyle = '#5a6a7a';
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.moveTo(size * 0.65, -size * 0.55);
    ctx.lineTo(size * 0.6, -size * 0.8);
    ctx.stroke();
    
    ctx.restore();
  };

  const getDifficultyMultiplier = () => {
    const level = gameStateRef.current.difficultyLevel;
    const score = gameStateRef.current.score;
    
    const baseMeteorRate = 0.016 * (1 + level * 0.2);
    let meteorMultiplier = 0.75;
    
    // Reduce meteors by 20% once player reaches 1000 points
    if (score >= 1000) {
      meteorMultiplier *= 0.8;
    }
    
    return {
      debrisSpawnRate: 0.08 * (1 + level * 0.15),
      meteorSpawnRate: baseMeteorRate * meteorMultiplier,
      meteorSpeed: 1 + level * 0.1,
      debrisSpeed: 1 + level * 0.05,
    };
  };

  const getEdgeSpawnPosition = (): { x: number; y: number; edge: 'top' | 'bottom' | 'left' | 'right' } => {
    const edge = ['top', 'bottom', 'left', 'right'][Math.floor(Math.random() * 4)] as 'top' | 'bottom' | 'left' | 'right';
    const margin = 30;
    
    switch (edge) {
      case 'top':
        return { x: Math.random() * CANVAS_WIDTH, y: -margin, edge };
      case 'bottom':
        return { x: Math.random() * CANVAS_WIDTH, y: CANVAS_HEIGHT + margin, edge };
      case 'left':
        return { x: -margin, y: Math.random() * CANVAS_HEIGHT, edge };
      case 'right':
        return { x: CANVAS_WIDTH + margin, y: Math.random() * CANVAS_HEIGHT, edge };
    }
  };

  const getInwardVelocity = (x: number, y: number, minSpeed: number, maxSpeed: number, curved: boolean = false): { vx: number; vy: number } => {
    const centerX = CANVAS_WIDTH / 2;
    const centerY = CANVAS_HEIGHT / 2;
    
    const targetX = centerX + (Math.random() - 0.5) * CANVAS_WIDTH * 0.6;
    const targetY = centerY + (Math.random() - 0.5) * CANVAS_HEIGHT * 0.6;
    
    const dx = targetX - x;
    const dy = targetY - y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
    
    let vx = (dx / dist) * speed;
    let vy = (dy / dist) * speed;
    
    if (curved) {
      const curveAmount = (Math.random() - 0.5) * 0.5;
      const tempVx = vx;
      vx = vx * Math.cos(curveAmount) - vy * Math.sin(curveAmount);
      vy = tempVx * Math.sin(curveAmount) + vy * Math.cos(curveAmount);
    }
    
    return { vx, vy };
  };

  const getTrashType = (size: number): 'bottle' | 'bag' | 'can' => {
    if (size < 8) return 'bottle';
    if (size <= 15) return 'bag';
    return 'can';
  };

  const getTrashColorVariance = (type: 'bottle' | 'bag' | 'can'): string => {
    const variance = () => Math.floor(Math.random() * 40) - 20;
    if (type === 'bottle') {
      const blues = ['#88ccff', '#66aadd', '#aaddff', '#77bbee', '#99ddff'];
      return blues[Math.floor(Math.random() * blues.length)];
    } else if (type === 'bag') {
      const grays = ['#ffffff', '#eeeeee', '#dddddd', '#cccccc', '#e8e8e8'];
      return grays[Math.floor(Math.random() * grays.length)];
    } else {
      const metals = ['#aaaaaa', '#888888', '#bb8866', '#999999', '#aa7755', '#cccccc'];
      return metals[Math.floor(Math.random() * metals.length)];
    }
  };

  const spawnDebris = () => {
    const state = gameStateRef.current;
    // Don't spawn during EMP recovery
    if (state.empRecoveryTimer > 0) return;
    
    const difficulty = getDifficultyMultiplier();
    if (Math.random() < difficulty.debrisSpawnRate) {
      const truck = state.truck;
      
      let size: number;
      let trashType: 'bottle' | 'bag' | 'can';
      const roll = Math.random();
      
      if (truck.size > 40 && roll < 0.10) {
        size = 18 + Math.random() * 7;
        trashType = 'can';
      } else if (roll < 0.30) {
        size = 10 + Math.random() * 5;
        trashType = 'bag';
      } else {
        size = 4 + Math.random() * 4;
        trashType = 'bottle';
      }
      
      const { x, y } = getEdgeSpawnPosition();
      const baseSpeed = 0.5 + Math.random() * 1.5;
      const { vx, vy } = getInwardVelocity(x, y, baseSpeed * difficulty.debrisSpeed, (baseSpeed + 0.5) * difficulty.debrisSpeed);
      
      gameStateRef.current.debris.push({
        x,
        y,
        size,
        vx,
        vy,
        color: getTrashColorVariance(trashType),
        trashType,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.08,
        spawnTime: Date.now(),
        bobOffset: Math.random() * Math.PI * 2,
        spawnGlow: 30,
        wobbleOffset: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.5 + Math.random() * 1.5,
      });
    }
  };

  const drawWaterBottle = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, rotation: number, wobble: number = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(wobble, wobble);
    
    const bottleWidth = size * 0.65;
    const bottleHeight = size * 2.4;
    const capHeight = size * 0.45;
    const neckWidth = bottleWidth * 0.45;
    const neckHeight = size * 0.5;
    
    // Dark space shadow (toned down)
    ctx.shadowColor = 'rgba(0, 0, 0, 0.64)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 3;
    
    // Bottle body - semi-transparent PET plastic
    const bottleGrad = ctx.createLinearGradient(-bottleWidth / 2, 0, bottleWidth / 2, 0);
    bottleGrad.addColorStop(0, 'rgba(60, 80, 100, 0.4)');
    bottleGrad.addColorStop(0.2, 'rgba(100, 140, 180, 0.5)');
    bottleGrad.addColorStop(0.5, 'rgba(150, 200, 230, 0.35)');
    bottleGrad.addColorStop(0.8, 'rgba(80, 100, 120, 0.5)');
    bottleGrad.addColorStop(1, 'rgba(40, 50, 60, 0.6)');
    
    ctx.fillStyle = bottleGrad;
    ctx.beginPath();
    ctx.roundRect(-bottleWidth / 2, -bottleHeight / 2 + neckHeight, bottleWidth, bottleHeight - neckHeight, size * 0.1);
    ctx.fill();
    
    // Neck
    ctx.beginPath();
    ctx.moveTo(-neckWidth / 2, -bottleHeight / 2 + neckHeight);
    ctx.lineTo(-neckWidth / 2, -bottleHeight / 2);
    ctx.lineTo(neckWidth / 2, -bottleHeight / 2);
    ctx.lineTo(neckWidth / 2, -bottleHeight / 2 + neckHeight);
    ctx.quadraticCurveTo(bottleWidth / 2, -bottleHeight / 2 + neckHeight + size * 0.12, bottleWidth / 2, -bottleHeight / 2 + neckHeight + size * 0.25);
    ctx.lineTo(-bottleWidth / 2, -bottleHeight / 2 + neckHeight + size * 0.25);
    ctx.quadraticCurveTo(-bottleWidth / 2, -bottleHeight / 2 + neckHeight + size * 0.12, -neckWidth / 2, -bottleHeight / 2 + neckHeight);
    ctx.fill();
    
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    
    // Internal refraction/specular
    ctx.globalAlpha = 0.6;
    const specGrad = ctx.createLinearGradient(-bottleWidth / 2, 0, bottleWidth * 0.2, 0);
    specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.0)');
    specGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0.35)');
    specGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.15)');
    specGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.roundRect(-bottleWidth / 2 + 2, -bottleHeight / 2 + neckHeight + 3, bottleWidth * 0.4, bottleHeight - neckHeight - 6, size * 0.08);
    ctx.fill();
    
    // Weathered label wrap
    ctx.globalAlpha = 0.7;
    const labelGrad = ctx.createLinearGradient(-bottleWidth / 2, 0, bottleWidth / 2, 0);
    labelGrad.addColorStop(0, '#1a3355');
    labelGrad.addColorStop(0.3, '#2a5588');
    labelGrad.addColorStop(0.7, '#2a5588');
    labelGrad.addColorStop(1, '#1a3355');
    ctx.fillStyle = labelGrad;
    ctx.fillRect(-bottleWidth / 2 + 1, bottleHeight * 0.0, bottleWidth - 2, size * 0.55);
    
    // Label text lines (worn)
    ctx.strokeStyle = 'rgba(200, 220, 255, 0.4)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-bottleWidth / 2 + 4, bottleHeight * 0.05 + i * size * 0.15);
      ctx.lineTo(bottleWidth / 2 - 4, bottleHeight * 0.05 + i * size * 0.15);
      ctx.stroke();
    }
    
    // Cap - worn plastic
    ctx.globalAlpha = 1;
    const capGrad = ctx.createLinearGradient(-neckWidth * 0.6, -bottleHeight / 2 - capHeight, neckWidth * 0.6, -bottleHeight / 2);
    capGrad.addColorStop(0, '#555555');
    capGrad.addColorStop(0.3, '#888888');
    capGrad.addColorStop(0.7, '#666666');
    capGrad.addColorStop(1, '#444444');
    ctx.fillStyle = capGrad;
    ctx.beginPath();
    ctx.ellipse(0, -bottleHeight / 2 - capHeight * 0.3, neckWidth * 0.6, capHeight * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#777777';
    ctx.beginPath();
    ctx.ellipse(0, -bottleHeight / 2 - capHeight * 0.1, neckWidth * 0.6, capHeight * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Cap ridges
    ctx.strokeStyle = '#555555';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-neckWidth * 0.5, -bottleHeight / 2 - capHeight * 0.55 + i * 1.5);
      ctx.lineTo(neckWidth * 0.5, -bottleHeight / 2 - capHeight * 0.55 + i * 1.5);
      ctx.stroke();
    }
    
    // Scratches and wear
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(-bottleWidth * 0.3, -bottleHeight * 0.2);
    ctx.lineTo(-bottleWidth * 0.1, bottleHeight * 0.3);
    ctx.stroke();
    
    ctx.restore();
  };

  const drawPlasticBag = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, rotation: number, wobble: number = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(wobble, wobble);
    
    const time = Date.now() * 0.0015;
    const flutter1 = Math.sin(time + x * 0.01) * 0.04;
    const flutter2 = Math.cos(time * 1.2 + y * 0.01) * 0.03;
    
    // Deep space shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.56)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 4;
    
    // Square bag body - more rectangular trash bag shape
    const bagGrad = ctx.createLinearGradient(-size * 0.7, -size * 0.6, size * 0.7, size * 0.6);
    bagGrad.addColorStop(0, 'rgba(130, 140, 150, 0.75)');
    bagGrad.addColorStop(0.3, 'rgba(160, 170, 180, 0.7)');
    bagGrad.addColorStop(0.6, 'rgba(140, 150, 160, 0.75)');
    bagGrad.addColorStop(1, 'rgba(110, 120, 130, 0.8)');
    
    ctx.fillStyle = bagGrad;
    ctx.beginPath();
    // More square shape with slight bulges
    ctx.moveTo(-size * 0.6, -size * 0.5 + flutter1 * size);
    ctx.lineTo(-size * 0.65, -size * 0.1);
    ctx.quadraticCurveTo(-size * 0.7, size * 0.3, -size * 0.6, size * 0.55);
    ctx.lineTo(-size * 0.2, size * 0.6);
    ctx.quadraticCurveTo(size * 0.1, size * 0.65, size * 0.4, size * 0.58);
    ctx.lineTo(size * 0.6, size * 0.5);
    ctx.quadraticCurveTo(size * 0.68, size * 0.2, size * 0.65, -size * 0.15 + flutter2 * size);
    ctx.lineTo(size * 0.55, -size * 0.5);
    ctx.lineTo(size * 0.2, -size * 0.55);
    ctx.quadraticCurveTo(-size * 0.1, -size * 0.58, -size * 0.4, -size * 0.52);
    ctx.lineTo(-size * 0.6, -size * 0.5 + flutter1 * size);
    ctx.fill();
    
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    
    // Crumple folds - darker creases on square bag
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-size * 0.5, -size * 0.35);
    ctx.lineTo(-size * 0.3, size * 0.1);
    ctx.lineTo(size * 0.0, size * 0.4);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(-size * 0.25, -size * 0.2);
    ctx.lineTo(size * 0.15, size * 0.25);
    ctx.lineTo(size * 0.45, size * 0.35);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(size * 0.3, -size * 0.4);
    ctx.lineTo(size * 0.4, size * 0.0);
    ctx.lineTo(size * 0.5, size * 0.35);
    ctx.stroke();
    
    // Specular highlights on crumples
    ctx.strokeStyle = 'rgba(220, 230, 240, 0.35)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-size * 0.45, -size * 0.25);
    ctx.lineTo(-size * 0.15, size * 0.15);
    ctx.lineTo(size * 0.25, size * 0.3);
    ctx.stroke();
    
    // Handle ties at top - centered on square bag
    ctx.fillStyle = 'rgba(120, 130, 140, 0.85)';
    ctx.beginPath();
    ctx.moveTo(-size * 0.25, -size * 0.52);
    ctx.quadraticCurveTo(-size * 0.35 + flutter1 * size * 0.3, -size * 0.9, -size * 0.15, -size * 0.8);
    ctx.quadraticCurveTo(-size * 0.05, -size * 0.7, -size * 0.1, -size * 0.55);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(size * 0.2, -size * 0.54);
    ctx.quadraticCurveTo(size * 0.35 + flutter2 * size * 0.3, -size * 0.88, size * 0.15, -size * 0.78);
    ctx.quadraticCurveTo(size * 0.05, -size * 0.68, size * 0.08, -size * 0.56);
    ctx.closePath();
    ctx.fill();
    
    // Knot detail
    ctx.fillStyle = 'rgba(90, 100, 110, 0.9)';
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.55, size * 0.12, size * 0.07, 0.1, 0, Math.PI * 2);
    ctx.fill();
    
    // Ambient occlusion at bottom
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(0, size * 0.58, size * 0.45, size * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  };

  const drawMetalCan = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, rotation: number, wobble: number = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(wobble, wobble);
    
    // Deep space shadow (toned down)
    ctx.shadowColor = 'rgba(0, 0, 0, 0.64)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 4;
    
    // Weathered metal cylinder body
    const bodyGradient = ctx.createLinearGradient(-size * 0.6, 0, size * 0.6, 0);
    bodyGradient.addColorStop(0, '#3a3a3a');
    bodyGradient.addColorStop(0.15, '#5a5a5a');
    bodyGradient.addColorStop(0.3, '#7a7a7a');
    bodyGradient.addColorStop(0.5, '#8a8a8a');
    bodyGradient.addColorStop(0.7, '#6a6a6a');
    bodyGradient.addColorStop(0.85, '#4a4a4a');
    bodyGradient.addColorStop(1, '#2a2a2a');
    
    ctx.fillStyle = bodyGradient;
    ctx.beginPath();
    ctx.roundRect(-size * 0.55, -size * 0.8, size * 1.1, size * 1.6, size * 0.06);
    ctx.fill();
    
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    
    // Dent marks on body
    ctx.fillStyle = 'rgba(40, 40, 40, 0.5)';
    ctx.beginPath();
    ctx.moveTo(-size * 0.45, -size * 0.35);
    ctx.quadraticCurveTo(-size * 0.6, -size * 0.15, -size * 0.5, size * 0.05);
    ctx.lineTo(-size * 0.55, size * 0.05);
    ctx.quadraticCurveTo(-size * 0.7, -size * 0.15, -size * 0.55, -size * 0.4);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(size * 0.4, size * 0.1);
    ctx.quadraticCurveTo(size * 0.55, size * 0.3, size * 0.45, size * 0.55);
    ctx.lineTo(size * 0.55, size * 0.55);
    ctx.quadraticCurveTo(size * 0.65, size * 0.25, size * 0.5, size * 0.05);
    ctx.closePath();
    ctx.fill();
    
    // Rust spots
    const rustSpots = [
      { x: -size * 0.25, y: -size * 0.4, r: size * 0.12 },
      { x: size * 0.3, y: size * 0.2, r: size * 0.15 },
      { x: -size * 0.15, y: size * 0.45, r: size * 0.1 },
      { x: size * 0.2, y: -size * 0.25, r: size * 0.08 },
    ];
    
    rustSpots.forEach(spot => {
      const rustGrad = ctx.createRadialGradient(spot.x, spot.y, 0, spot.x, spot.y, spot.r);
      rustGrad.addColorStop(0, 'rgba(140, 80, 40, 0.7)');
      rustGrad.addColorStop(0.4, 'rgba(100, 60, 30, 0.5)');
      rustGrad.addColorStop(0.7, 'rgba(80, 50, 25, 0.3)');
      rustGrad.addColorStop(1, 'rgba(60, 40, 20, 0)');
      ctx.fillStyle = rustGrad;
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
      ctx.fill();
    });
    
    // Rim lines
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-size * 0.55, -size * 0.55);
    ctx.lineTo(size * 0.55, -size * 0.55);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-size * 0.55, size * 0.55);
    ctx.lineTo(size * 0.55, size * 0.55);
    ctx.stroke();
    
    // Top lid
    const lidGrad = ctx.createRadialGradient(0, -size * 0.8, 0, 0, -size * 0.8, size * 0.55);
    lidGrad.addColorStop(0, '#6a6a6a');
    lidGrad.addColorStop(0.5, '#5a5a5a');
    lidGrad.addColorStop(1, '#3a3a3a');
    ctx.fillStyle = lidGrad;
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.8, size * 0.55, size * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Inner lid ring
    ctx.fillStyle = '#4a4a4a';
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.8, size * 0.4, size * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Pull tab
    ctx.fillStyle = '#5a5a5a';
    ctx.beginPath();
    ctx.moveTo(size * 0.08, -size * 0.8);
    ctx.lineTo(size * 0.32, -size * 0.92);
    ctx.lineTo(size * 0.38, -size * 0.85);
    ctx.lineTo(size * 0.14, -size * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a3a3a';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    
    // Bottom
    ctx.fillStyle = '#4a4a4a';
    ctx.beginPath();
    ctx.ellipse(0, size * 0.8, size * 0.55, size * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Specular highlight strip
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath();
    ctx.moveTo(-size * 0.38, -size * 0.7);
    ctx.lineTo(-size * 0.28, -size * 0.7);
    ctx.lineTo(-size * 0.28, size * 0.65);
    ctx.lineTo(-size * 0.38, size * 0.65);
    ctx.fill();
    
    // Wear scratches
    ctx.strokeStyle = 'rgba(100, 100, 100, 0.4)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(-size * 0.2, -size * 0.5);
    ctx.lineTo(size * 0.1, size * 0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(size * 0.15, -size * 0.6);
    ctx.lineTo(size * 0.35, size * 0.2);
    ctx.stroke();
    
    ctx.restore();
  };
  
  const drawSatellite = (ctx: CanvasRenderingContext2D, x: number, y: number, rotation: number, size: number = 15) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    const bodyWidth = size * 1.2;
    const bodyHeight = size * 0.6;
    const panelWidth = size * 1.5;
    const panelHeight = size * 0.8;
    
    ctx.fillStyle = '#c0c0c0';
    ctx.strokeStyle = '#888888';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-bodyWidth / 2, -bodyHeight / 2, bodyWidth, bodyHeight, 2);
    ctx.fill();
    ctx.stroke();
    
    ctx.fillStyle = '#999999';
    ctx.fillRect(-bodyWidth / 2 + 2, -bodyHeight / 2 + 2, bodyWidth * 0.3, bodyHeight - 4);
    
    const panelGradient = ctx.createLinearGradient(-bodyWidth / 2 - panelWidth, 0, -bodyWidth / 2 - panelWidth + panelWidth, 0);
    panelGradient.addColorStop(0, '#1a3a6e');
    panelGradient.addColorStop(0.5, '#2a5a9e');
    panelGradient.addColorStop(1, '#1a3a6e');
    
    ctx.fillStyle = panelGradient;
    ctx.strokeStyle = '#ffcc00';
    ctx.lineWidth = 1.5;
    
    ctx.beginPath();
    ctx.rect(-bodyWidth / 2 - panelWidth - 2, -panelHeight / 2, panelWidth, panelHeight);
    ctx.fill();
    ctx.stroke();
    
    ctx.beginPath();
    ctx.rect(bodyWidth / 2 + 2, -panelHeight / 2, panelWidth, panelHeight);
    ctx.fill();
    ctx.stroke();
    
    ctx.strokeStyle = '#4488bb';
    ctx.lineWidth = 0.5;
    for (let i = 1; i < 4; i++) {
      const xOff = (panelWidth / 4) * i;
      ctx.beginPath();
      ctx.moveTo(-bodyWidth / 2 - panelWidth - 2 + xOff, -panelHeight / 2);
      ctx.lineTo(-bodyWidth / 2 - panelWidth - 2 + xOff, panelHeight / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bodyWidth / 2 + 2 + xOff, -panelHeight / 2);
      ctx.lineTo(bodyWidth / 2 + 2 + xOff, panelHeight / 2);
      ctx.stroke();
    }
    
    ctx.strokeStyle = '#dddddd';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -bodyHeight / 2);
    ctx.lineTo(0, -bodyHeight / 2 - size * 0.6);
    ctx.stroke();
    
    ctx.fillStyle = '#ff4444';
    ctx.beginPath();
    ctx.arc(0, -bodyHeight / 2 - size * 0.6, 2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.shadowColor = '#00ffff';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#00ffff';
    ctx.beginPath();
    ctx.arc(bodyWidth / 4, 0, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    ctx.restore();
  };

  const drawFlyingSaucer = (ctx: CanvasRenderingContext2D, x: number, y: number, rotation: number, size: number = 20) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    const time = gameStateRef.current.gameTime;
    const hover = Math.sin(time * 0.15) * 2;
    
    // Outer glow
    ctx.shadowColor = 'rgba(0, 255, 200, 0.8)';
    ctx.shadowBlur = 15;
    
    // Bottom disc - metallic silver/chrome
    const bottomGrad = ctx.createRadialGradient(0, size * 0.1, 0, 0, size * 0.1, size * 1.2);
    bottomGrad.addColorStop(0, '#e0e8f0');
    bottomGrad.addColorStop(0.3, '#a0b0c0');
    bottomGrad.addColorStop(0.6, '#708090');
    bottomGrad.addColorStop(0.8, '#506070');
    bottomGrad.addColorStop(1, '#304050');
    
    ctx.fillStyle = bottomGrad;
    ctx.beginPath();
    ctx.ellipse(0, size * 0.15 + hover * 0.1, size * 1.1, size * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Rim edge highlight
    ctx.strokeStyle = 'rgba(200, 220, 240, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, size * 0.15 + hover * 0.1, size * 1.1, size * 0.35, 0, Math.PI * 0.8, Math.PI * 0.2);
    ctx.stroke();
    
    // Upper dome - glass/chrome
    const domeGrad = ctx.createRadialGradient(-size * 0.2, -size * 0.3, 0, 0, -size * 0.1, size * 0.7);
    domeGrad.addColorStop(0, '#f0f8ff');
    domeGrad.addColorStop(0.2, '#c0d0e0');
    domeGrad.addColorStop(0.5, '#8090a0');
    domeGrad.addColorStop(0.8, '#506070');
    domeGrad.addColorStop(1, '#304050');
    
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.1 + hover * 0.1, size * 0.55, size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Dome glass reflection
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.ellipse(-size * 0.15, -size * 0.25, size * 0.2, size * 0.12, -0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // Rotating lights around rim
    ctx.shadowBlur = 8;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + time * 0.1;
      const lx = Math.cos(angle) * size * 0.9;
      const ly = size * 0.15 + Math.sin(angle) * size * 0.25;
      const brightness = (Math.sin(time * 0.3 + i) + 1) * 0.5;
      
      ctx.fillStyle = `rgba(0, 255, 200, ${0.5 + brightness * 0.5})`;
      ctx.shadowColor = 'rgba(0, 255, 200, 0.8)';
      ctx.beginPath();
      ctx.arc(lx, ly + hover * 0.1, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Center bottom light (tractor beam hint)
    ctx.shadowColor = 'rgba(0, 255, 200, 1)';
    ctx.shadowBlur = 20;
    ctx.fillStyle = 'rgba(0, 255, 200, 0.8)';
    ctx.beginPath();
    ctx.arc(0, size * 0.25 + hover * 0.1, size * 0.15, 0, Math.PI * 2);
    ctx.fill();
    
    // EMP symbol on dome
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(0, 255, 200, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -size * 0.15, size * 0.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-size * 0.12, -size * 0.15);
    ctx.lineTo(size * 0.12, -size * 0.15);
    ctx.moveTo(0, -size * 0.27);
    ctx.lineTo(0, -size * 0.03);
    ctx.stroke();
    
    ctx.shadowBlur = 0;
    ctx.restore();
  };

  const generateRockShape = (numPoints: number): number[] => {
    const points: number[] = [];
    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * Math.PI * 2;
      const radius = 0.6 + Math.random() * 0.4;
      points.push(radius);
    }
    return points;
  };

  const spawnMeteor = () => {
    const state = gameStateRef.current;
    // Don't spawn during EMP recovery
    if (state.empRecoveryTimer > 0) return;
    
    const difficulty = getDifficultyMultiplier();
    if (Math.random() < difficulty.meteorSpawnRate) {
      const speed = difficulty.meteorSpeed;
      const isComet = Math.random() < 0.3;
      const size = 15 + Math.random() * 20;
      
      const { x, y } = getEdgeSpawnPosition();
      
      let vx, vy;
      if (isComet) {
        const vel = getInwardVelocity(x, y, 1 * speed, 2.7 * speed, true);
        vx = vel.vx;
        vy = vel.vy;
      } else {
        const vel = getInwardVelocity(x, y, 3 * speed, 5.4 * speed, false);
        vx = vel.vx;
        vy = vel.vy;
      }
      
      gameStateRef.current.meteors.push({
        x,
        y,
        size,
        vx,
        vy,
        color: isComet ? '#aaeeff' : '#ff4444',
        spaceType: isComet ? 'comet' : 'meteor',
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.03,
        rockShape: generateRockShape(8 + Math.floor(Math.random() * 4)),
        tailHistory: [] as { x: number; y: number }[],
        spawnGlow: 40,
      });
    }
  };

  const drawMeteorTail = (ctx: CanvasRenderingContext2D, m: any, segments: number) => {
    if (!m.tailHistory || m.tailHistory.length < 2) return;
    
    const tailLength = Math.min(m.tailHistory.length, segments);
    
    // Debris trail particles
    for (let i = 0; i < tailLength - 1; i++) {
      const t = i / tailLength;
      const alpha = (1 - t) * 0.6;
      const segmentSize = m.size * (1 - t * 0.75) * 0.4;
      
      ctx.save();
      ctx.globalAlpha = alpha;
      
      // Rocky debris fragments
      const fragGrad = ctx.createRadialGradient(m.tailHistory[i].x, m.tailHistory[i].y, 0, m.tailHistory[i].x, m.tailHistory[i].y, segmentSize);
      fragGrad.addColorStop(0, 'rgba(180, 120, 80, 0.8)');
      fragGrad.addColorStop(0.5, 'rgba(100, 70, 50, 0.6)');
      fragGrad.addColorStop(1, 'rgba(60, 40, 30, 0.2)');
      ctx.fillStyle = fragGrad;
      ctx.beginPath();
      ctx.arc(m.tailHistory[i].x, m.tailHistory[i].y, segmentSize, 0, Math.PI * 2);
      ctx.fill();
      
      // Heat glow
      ctx.shadowColor = 'rgba(204, 68, 0, 0.8)';
      ctx.shadowBlur = 5;
      ctx.fillStyle = `rgba(255, ${100 - t * 60}, 0, ${alpha * 0.5})`;
      ctx.beginPath();
      ctx.arc(m.tailHistory[i].x, m.tailHistory[i].y, segmentSize * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();
    }
  };

  const drawCometTail = (ctx: CanvasRenderingContext2D, m: any, segments: number) => {
    if (!m.tailHistory || m.tailHistory.length < 2) return;
    
    const tailLength = Math.min(m.tailHistory.length, segments);
    
    // Vapor/ice particle trail
    for (let i = 0; i < tailLength - 1; i++) {
      const t = i / tailLength;
      const alpha = (1 - t) * 0.55;
      const segmentSize = m.size * (1 - t * 0.85) * 0.35;
      
      ctx.save();
      ctx.globalAlpha = alpha;
      
      // Icy vapor particles
      const iceGrad = ctx.createRadialGradient(m.tailHistory[i].x, m.tailHistory[i].y, 0, m.tailHistory[i].x, m.tailHistory[i].y, segmentSize);
      iceGrad.addColorStop(0, 'rgba(200, 230, 255, 0.8)');
      iceGrad.addColorStop(0.4, 'rgba(150, 200, 230, 0.5)');
      iceGrad.addColorStop(0.7, 'rgba(100, 150, 200, 0.3)');
      iceGrad.addColorStop(1, 'rgba(60, 100, 150, 0.1)');
      ctx.fillStyle = iceGrad;
      ctx.shadowColor = 'rgba(136, 204, 255, 0.8)';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(m.tailHistory[i].x, m.tailHistory[i].y, segmentSize, 0, Math.PI * 2);
      ctx.fill();
      
      // Sublimating ice sparkles
      if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.arc(m.tailHistory[i].x + (Math.random() - 0.5) * segmentSize, 
                m.tailHistory[i].y + (Math.random() - 0.5) * segmentSize, 
                1, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.shadowBlur = 0;
      ctx.restore();
    }
  };

  const drawAsteroid = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rotation: number, rockShape: number[], isBoss: boolean) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    // Deep shadow (toned down)
    ctx.shadowColor = 'rgba(0, 0, 0, 0.64)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 3;
    
    // Rocky body with gradient
    const rockGrad = ctx.createRadialGradient(-size * 0.3, -size * 0.3, 0, 0, 0, size * 1.2);
    rockGrad.addColorStop(0, '#6a5a4a');
    rockGrad.addColorStop(0.3, '#4a4038');
    rockGrad.addColorStop(0.6, '#3a3028');
    rockGrad.addColorStop(1, '#2a201a');
    
    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    const numPoints = rockShape.length;
    for (let i = 0; i <= numPoints; i++) {
      const idx = i % numPoints;
      const angle = (idx / numPoints) * Math.PI * 2;
      const radius = rockShape[idx] * size;
      const px = Math.cos(angle) * radius;
      const py = Math.sin(angle) * radius;
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    
    // Rocky edge definition
    ctx.strokeStyle = '#1a1510';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    
    // Impact craters
    const craters = [
      { x: -size * 0.25, y: -size * 0.15, r: size * 0.2 },
      { x: size * 0.3, y: size * 0.15, r: size * 0.15 },
      { x: size * 0.05, y: -size * 0.4, r: size * 0.12 },
      { x: -size * 0.35, y: size * 0.25, r: size * 0.1 },
    ];
    
    craters.forEach(crater => {
      const craterGrad = ctx.createRadialGradient(crater.x, crater.y, 0, crater.x, crater.y, crater.r);
      craterGrad.addColorStop(0, 'rgba(20, 15, 10, 0.8)');
      craterGrad.addColorStop(0.6, 'rgba(40, 30, 25, 0.5)');
      craterGrad.addColorStop(1, 'rgba(60, 50, 40, 0)');
      ctx.fillStyle = craterGrad;
      ctx.beginPath();
      ctx.arc(crater.x, crater.y, crater.r, 0, Math.PI * 2);
      ctx.fill();
      
      // Crater rim highlight
      ctx.strokeStyle = 'rgba(100, 90, 80, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(crater.x, crater.y, crater.r * 0.85, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
    });
    
    // Surface cracks/fissures
    ctx.strokeStyle = 'rgba(30, 25, 20, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-size * 0.5, -size * 0.1);
    ctx.lineTo(size * 0.1, size * 0.35);
    ctx.moveTo(size * 0.15, -size * 0.5);
    ctx.lineTo(size * 0.45, size * 0.05);
    ctx.stroke();
    
    // Specular highlights
    ctx.fillStyle = 'rgba(150, 140, 130, 0.25)';
    ctx.beginPath();
    ctx.ellipse(-size * 0.35, -size * 0.35, size * 0.15, size * 0.08, -0.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Boss-specific glow
    if (isBoss) {
      ctx.strokeStyle = '#ff4400';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(255, 102, 0, 0.8)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      for (let i = 0; i <= numPoints; i++) {
        const idx = i % numPoints;
        const angle = (idx / numPoints) * Math.PI * 2;
        const radius = rockShape[idx] * size * 1.05;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    
    ctx.restore();
  };

  const drawComet = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rotation: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    // Outer coma (gas/dust halo)
    const comaGrad = ctx.createRadialGradient(0, 0, size * 0.3, 0, 0, size * 1.3);
    comaGrad.addColorStop(0, 'rgba(200, 230, 255, 0.4)');
    comaGrad.addColorStop(0.5, 'rgba(150, 200, 230, 0.2)');
    comaGrad.addColorStop(1, 'rgba(100, 150, 200, 0)');
    ctx.fillStyle = comaGrad;
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.3, 0, Math.PI * 2);
    ctx.fill();
    
    // Icy core
    const coreGrad = ctx.createRadialGradient(-size * 0.15, -size * 0.15, 0, 0, 0, size * 0.85);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.2, '#e0f0ff');
    coreGrad.addColorStop(0.5, '#b0d0e8');
    coreGrad.addColorStop(0.8, '#80a0c0');
    coreGrad.addColorStop(1, '#506080');
    
    ctx.fillStyle = coreGrad;
    ctx.shadowColor = 'rgba(136, 204, 255, 0.8)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Surface frost texture
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(-size * 0.4, -size * 0.2);
    ctx.lineTo(-size * 0.1, size * 0.3);
    ctx.moveTo(size * 0.1, -size * 0.5);
    ctx.lineTo(size * 0.3, size * 0.1);
    ctx.stroke();
    
    // Bright ice spots
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.arc(-size * 0.25, -size * 0.2, size * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(size * 0.15, size * 0.1, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
    
    // Inner glow ring
    ctx.strokeStyle = 'rgba(200, 230, 255, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.restore();
  };

  const spawnBossMeteor = () => {
    const state = gameStateRef.current;
    // Don't spawn during EMP recovery
    if (state.empRecoveryTimer > 0) return;
    if (state.bossSpawned) return;
    
    state.bossSpawned = true;
    const bossHealth = 5 + state.currentWave * 2;
    
    const { x, y } = getEdgeSpawnPosition();
    const { vx, vy } = getInwardVelocity(x, y, 1.5, 2.5, false);
    
    gameStateRef.current.meteors.push({
      x,
      y,
      size: 40 + state.currentWave * 5,
      vx,
      vy,
      color: '#ff0000',
      isBoss: true,
      health: bossHealth,
      spaceType: 'meteor',
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.02,
      rockShape: generateRockShape(10 + Math.floor(Math.random() * 4)),
      tailHistory: [] as { x: number; y: number }[],
      spawnGlow: 60,
    });
    
  };

  const spawnPowerUp = () => {
    const state = gameStateRef.current;
    
    // Spawn EMP flying saucer at every 500 points
    const empSpawnThreshold = Math.floor(state.score / 500) * 500;
    if (empSpawnThreshold >= 500 && empSpawnThreshold > state.lastEmpSpawnScore) {
      state.lastEmpSpawnScore = empSpawnThreshold;
      
      const { x, y } = getEdgeSpawnPosition();
      const { vx, vy } = getInwardVelocity(x, y, 0.5, 1.0, false);
      
      state.powerUps.push({
        x,
        y,
        size: 22,
        type: 'emp',
        vx,
        vy,
        spawnGlow: 60,
        isFlyingSaucer: true,
        saucerRotation: 0,
      });
      
      displayFact('EMP Flying Saucer detected! Collect it!', false);
    }
    
    // Spawn Magnet power-up at 4000 points
    if (state.score >= 4000 && !state.magnetSpawnedAt4000) {
      state.magnetSpawnedAt4000 = true;
      
      const { x, y } = getEdgeSpawnPosition();
      const { vx, vy } = getInwardVelocity(x, y, 0.8, 1.5, false);
      
      state.powerUps.push({
        x,
        y,
        size: 12,
        type: 'magnet',
        vx,
        vy,
        spawnGlow: 30,
      });
      
      displayFact('Magnet power-up spawned!', false);
    }
    
    // Don't spawn other power-ups during EMP recovery
    if (state.empRecoveryTimer > 0) return;
    
    if (Math.random() < 0.001125) {
      const { x, y } = getEdgeSpawnPosition();
      const { vx, vy } = getInwardVelocity(x, y, 0.6, 1.2, false);
      
      state.powerUps.push({
        x,
        y,
        size: 18,
        type: 'shield',
        vx,
        vy,
        spawnGlow: 45,
        isSatellite: true,
        satelliteRotation: Math.random() * Math.PI * 2,
      });
    }
    
    // Speed power-up spawn (reduced by 25%)
    if (Math.random() < 0.0016875) {
      const { x, y } = getEdgeSpawnPosition();
      const { vx, vy } = getInwardVelocity(x, y, 0.8, 1.5, false);
      
      state.powerUps.push({
        x,
        y,
        size: 12,
        type: 'speed',
        vx,
        vy,
        spawnGlow: 30,
      });
    }
    
    // Magnet power-up spawn (increased by another 25% from 0.0043945 to 0.0054931)
    if (Math.random() < 0.0054931) {
      const { x, y } = getEdgeSpawnPosition();
      const { vx, vy } = getInwardVelocity(x, y, 0.8, 1.5, false);
      
      state.powerUps.push({
        x,
        y,
        size: 12,
        type: 'magnet',
        vx,
        vy,
        spawnGlow: 30,
      });
    }
  };
  
  const [maxPowerCount, setMaxPowerCount] = useState(0);

  const activateEMP = () => {
    const state = gameStateRef.current;
    if (state.empCharges > 0 && !state.empBlastActive) {
      state.empCharges--;
      state.empBlastActive = true;
      state.empBlastRadius = 0;
      
      // Reset Max Power gauge/counter to allow chaining
      state.magnetActivationCount = 0;
      state.maxPowerTriggeredThisLife = false;
      
      // Stop magnet power-up if it's active
      const magnetIndex = state.activePowerUps.findIndex(p => p.type === 'magnet');
      if (magnetIndex >= 0) {
        state.activePowerUps.splice(magnetIndex, 1);
        state.magnetMultiplier = 1.0;
        const { stopMagnetHum } = useAudio.getState();
        stopMagnetHum();
      }
      
      // Clear all objects on screen
      state.debris = [];
      state.meteors = [];
      state.powerUps = state.powerUps.filter(p => p.type === 'emp');
      state.orbitingSatellites = [];
      
      // Add explosion particles at truck position
      for (let i = 0; i < 50; i++) {
        const angle = (i / 50) * Math.PI * 2;
        const speed = 5 + Math.random() * 5;
        gameStateRef.current.particles.push({
          x: state.truck.x,
          y: state.truck.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 40,
          color: `hsl(${160 + Math.random() * 40}, 100%, ${50 + Math.random() * 30}%)`,
        });
      }
      
      // Reset truck size to small
      state.truck.size = 20;
      setTruckSize(20);
      
      // Start recovery timer (3 seconds = 180 frames at 60fps)
      state.empRecoveryTimer = 180;
      
      displayFact('EMP BLAST! Truck shrunk! Objects cleared!', false);
      const { playEMP } = useAudio.getState();
      playEMP();
      
      // Show EMP fact pop-up (cycling through facts)
      const cycledFact = getNextEmpFact();
      setEmpFactPopup(cycledFact);
      setShowEmpFact(true);
      setTimeout(() => setShowEmpFact(false), 4000);
      
      setActivePowerUps([...state.activePowerUps]);
    }
  };

  const activatePowerUp = (type: PowerUpType) => {
    const state = gameStateRef.current;
    const existing = state.activePowerUps.findIndex(p => p.type === type);
    if (existing >= 0) {
      // If magnet is already active, increase multiplier by 25%
      if (type === 'magnet') {
        state.magnetMultiplier *= 1.25;
        state.magnetActivationCount++;
        // Reset to 5 seconds + 1 second for each additional magnet pickup
        state.activePowerUps[existing].duration = 300 + (state.magnetActivationCount * 60);
      } else {
        state.activePowerUps[existing].duration = 300;
      }
    } else {
      state.activePowerUps.push({ type, duration: 300 });
      // Reset counter when new magnet activation starts
      if (type === 'magnet') {
        state.magnetActivationCount = 0;
        playMagnetHum();
      }
    }
    setActivePowerUps([...state.activePowerUps]);
  };

  const hasActivePowerUp = (type: PowerUpType) => {
    return gameStateRef.current.activePowerUps.some(p => p.type === type);
  };

  const getNextEmpFact = () => {
    // If we've used all facts, reshuffle and start over
    if (empFactIndexRef.current >= empFactShuffleRef.current.length) {
      empFactShuffleRef.current = [...EMP_FACTS].sort(() => Math.random() - 0.5);
      empFactIndexRef.current = 0;
    }
    const fact = empFactShuffleRef.current[empFactIndexRef.current];
    empFactIndexRef.current++;
    return fact;
  };

  const getNextSpaceFact = () => {
    // If we've used all facts, reshuffle and start over
    if (spaceFactIndexRef.current >= spaceFactShuffleRef.current.length) {
      spaceFactShuffleRef.current = [...SPACE_FACTS].sort(() => Math.random() - 0.5);
      spaceFactIndexRef.current = 0;
    }
    const fact = spaceFactShuffleRef.current[spaceFactIndexRef.current];
    spaceFactIndexRef.current++;
    return fact;
  };

  const displayFact = (fact: string, isRoastMsg = false) => {
    setCurrentFact(fact);
    setIsRoast(isRoastMsg);
    setShowFact(true);
    setTimeout(() => setShowFact(false), 3000);
  };

  const lastTimeRef = useRef<number>(0);

  const update = (time: number) => {
    const state = gameStateRef.current;
    
    // Skip update if paused
    if (isPausedRef.current) {
      lastTimeRef.current = time;
      return;
    }

    if (!lastTimeRef.current) lastTimeRef.current = time;
    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;

    // Normalizing delta to 60fps (16.67ms per frame)
    const delta = deltaTime / (1000 / 60);
    // Limit delta to prevent huge jumps on lag spikes
    const limitedDelta = Math.min(delta, 3);
    
    // Skip update if respawning (except background scrolling)
    if (state.isRespawning) {
      scrollOffsetRef.current -= 0.2 * limitedDelta;
      if (scrollOffsetRef.current < -CANVAS_WIDTH) {
        scrollOffsetRef.current += CANVAS_WIDTH;
      }
      return;
    }
    
    // Update parallax scroll offset - 3 layers at different speeds
    scrollOffsetRef.current -= 0.2 * limitedDelta; // Layer 1: -0.2 px/frame
    if (scrollOffsetRef.current < -CANVAS_WIDTH) {
      scrollOffsetRef.current += CANVAS_WIDTH;
    }
    if (state.gameOver && !state.explosionActive) {
      return;
    }

    state.gameTime += limitedDelta;
    setGameTime(Math.floor(state.gameTime));
    state.wheelRotation += 0.15 * limitedDelta;
    
    if (state.collectTimer > 0) {
      state.collectTimer -= limitedDelta;
      if (Math.floor(state.collectTimer) % 3 === 0) {
        addTrashParticles();
      }
    }
    
    if (state.trashParticles) {
      for (let i = state.trashParticles.length - 1; i >= 0; i--) {
        const tp = state.trashParticles[i];
        tp.x += tp.vx * limitedDelta;
        tp.y += tp.vy * limitedDelta;
        tp.vy += 0.1 * limitedDelta;
        tp.life -= limitedDelta;
        if (tp.life <= 0) {
          state.trashParticles.splice(i, 1);
        }
      }
    }
    
    // EMP blast animation
    if (state.empBlastActive) {
      state.empBlastRadius += 25 * limitedDelta;
      if (state.empBlastRadius >= state.empBlastMaxRadius) {
        state.empBlastActive = false;
        state.empBlastRadius = 0;
      }
    }
    
    // EMP recovery timer - don't spawn objects during recovery
    if (state.empRecoveryTimer > 0) {
      state.empRecoveryTimer -= limitedDelta;
    }

    // MaxPower meteor clear timer
    if (state.maxPowerClearTimer > 0) {
      state.maxPowerClearTimer -= limitedDelta;
    }
    
    const newLevel = Math.floor(state.gameTime / 1800) + 1;
    if (newLevel !== state.difficultyLevel) {
      state.difficultyLevel = newLevel;
    }

    if (state.waveKillCount >= 15 + state.currentWave * 5) {
      state.currentWave++;
      state.waveKillCount = 0;
      state.bossSpawned = false;
      setCurrentWave(state.currentWave);
      setShowWaveAnnouncement(true);
      setTimeout(() => setShowWaveAnnouncement(false), 2000);
    }

    if (state.waveKillCount >= 10 + state.currentWave * 3) {
      spawnBossMeteor();
    }

    spawnDebris();
    // Skip meteor spawning during MaxPower clear period
    if (state.maxPowerClearTimer <= 0) {
      spawnMeteor();
    }
    spawnPowerUp();

    for (let i = state.activePowerUps.length - 1; i >= 0; i--) {
      state.activePowerUps[i].duration -= limitedDelta;

      // Check for MaxPower video trigger (magnet duration >= 11 seconds / 660 frames)
      if (state.activePowerUps[i].type === 'magnet' && 
          state.activePowerUps[i].duration >= 660 && 
          !state.maxPowerTriggeredThisLife) {
        state.maxPowerTriggeredThisLife = true;
        
        // Add extra life reward (up to 5 total)
        if (state.livesRemaining < 5) {
          state.livesRemaining++;
          setLivesRemaining(state.livesRemaining);
        }
        
        setMaxPowerCount(prev => prev + 1);
        setShowMaxPowerVideo(true);
        isPausedRef.current = true;
        setIsPaused(true);
      }

      if (state.activePowerUps[i].duration <= 0) {
        // Reset magnet multiplier when magnet power-up expires
        if (state.activePowerUps[i].type === 'magnet') {
          state.magnetMultiplier = 1.0;
          stopMagnetHum();
        }
        state.activePowerUps.splice(i, 1);
        setActivePowerUps([...state.activePowerUps]);
      }
    }

    const magnetRange = hasActivePowerUp('magnet') ? 100 * state.magnetMultiplier : 0;

    for (let i = state.debris.length - 1; i >= 0; i--) {
      const d = state.debris[i];
      
      if (magnetRange > 0) {
        const dx = state.truck.x - d.x;
        const dy = state.truck.y - d.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < magnetRange && dist > 0) {
          const pullStrength = 0.575 * limitedDelta;
          d.vx += (dx / dist) * pullStrength;
          d.vy += (dy / dist) * pullStrength;
        }
      }
      
      d.x += d.vx * limitedDelta;
      d.y += d.vy * limitedDelta;
      if (d.rotation !== undefined && d.rotationSpeed !== undefined) {
        d.rotation += d.rotationSpeed * limitedDelta;
      }
      if (d.spawnGlow !== undefined && d.spawnGlow > 0) {
        d.spawnGlow -= limitedDelta;
      }

      if (checkCollision(state.truck, d)) {
        addParticles(d.x, d.y, d.color);
        state.score += Math.floor(d.size);
        state.truck.size += d.size * 0.05632;
        state.debris.splice(i, 1);
        
        state.collectTimer = 15;
        
        playSuccess();
        
        setScore(state.score);
        setGameTime(state.gameTime);
        setTruckSize(Math.floor(state.truck.size));
        
        // Check for 5k milestone - only trigger once per session
        if (state.score >= 5000 && !state.fiveKShown && !five5kTriggered) {
          state.fiveKShown = true;
          setFive5kTriggered(true);
          setShow5kCelebration(true);
          
          // Pause game during celebration
          isPausedRef.current = true;
          setIsPaused(true);
          
          const { playSuccess } = useAudio.getState();
          playSuccess(); // Victory chime (re-using success sound for consistency)
          
          setTimeout(() => {
            setShow5kCelebration(false);
            isPausedRef.current = false;
            setIsPaused(false);
          }, 5000);
        }

        // Check for 10k milestone - only trigger once
        if (state.score >= 10000 && !state.tenKShown) {
          state.tenKShown = true;
          setShow10kCelebration(true);
          isPausedRef.current = true;
          setIsPaused(true);
        }
        
        if (state.score % 100 === 0 && state.score > 0) {
          state.nextFactIndex++;
        }
      } else if (d.x < -50 || d.x > CANVAS_WIDTH + 50 || d.y < -50 || d.y > CANVAS_HEIGHT + 50) {
        state.debris.splice(i, 1);
      }
    }

    for (let i = state.powerUps.length - 1; i >= 0; i--) {
      const p = state.powerUps[i];
      p.x += p.vx * limitedDelta;
      p.y += p.vy * limitedDelta;
      if (p.spawnGlow !== undefined && p.spawnGlow > 0) {
        p.spawnGlow -= limitedDelta;
      }
      if (p.satelliteRotation !== undefined) {
        p.satelliteRotation += 0.02 * limitedDelta;
      }
      if (p.saucerRotation !== undefined) {
        p.saucerRotation += 0.03 * limitedDelta;
      }

      if (checkCollision(state.truck, p)) {
        addParticles(p.x, p.y, '#00ff00', 15);
        
        if (p.isFlyingSaucer && p.type === 'emp') {
          if (state.empCharges < 3) {
            state.empCharges++;
          }
          addParticles(p.x, p.y, '#00ffc8', 30);
          displayFact('EMP Collected! Left-click to activate!', false);
        } else if (p.isSatellite && p.type === 'shield') {
          if (!state.orbitingSatellites) state.orbitingSatellites = [];
          const existingSatellites = state.orbitingSatellites.length;
          const angleOffset = existingSatellites * (Math.PI * 2 / 3);
          state.orbitingSatellites.push({
            angle: angleOffset,
            orbitRadius: state.truck.size + 30,
            duration: 480,
            rotation: 0,
            isDeparting: false,
            departX: 0,
            departY: 0,
            departVx: 0,
            departVy: 0,
            trail: [],
          });
          addParticles(p.x, p.y, '#00ffff', 25);
        } else {
          activatePowerUp(p.type);
        }
        
        state.powerUps.splice(i, 1);
        playSuccess();
      } else if (p.x < -50 || p.x > CANVAS_WIDTH + 50 || p.y < -50 || p.y > CANVAS_HEIGHT + 50) {
        state.powerUps.splice(i, 1);
      }
    }

    if (!state.orbitingSatellites) state.orbitingSatellites = [];
    for (let i = state.orbitingSatellites.length - 1; i >= 0; i--) {
      const sat = state.orbitingSatellites[i];
      
      if (sat.isDeparting) {
        sat.departX += sat.departVx * limitedDelta;
        sat.departY += sat.departVy * limitedDelta;
        sat.rotation += 0.1 * limitedDelta;
        
        sat.trail.unshift({ x: sat.departX, y: sat.departY, alpha: 1 });
        if (sat.trail.length > 15) sat.trail.pop();
        sat.trail.forEach(t => t.alpha *= Math.pow(0.9, limitedDelta));
        
        if (sat.departX < -100 || sat.departX > CANVAS_WIDTH + 100 ||
            sat.departY < -100 || sat.departY > CANVAS_HEIGHT + 100) {
          state.orbitingSatellites.splice(i, 1);
        }
      } else {
        sat.angle += 0.03 * limitedDelta;
        sat.rotation += 0.02 * limitedDelta;
        sat.orbitRadius = state.truck.size + 30;
        sat.duration -= limitedDelta;
        
        if (sat.duration <= 0) {
          const satX = state.truck.x + Math.cos(sat.angle) * sat.orbitRadius;
          const satY = state.truck.y + Math.sin(sat.angle) * sat.orbitRadius;
          const departAngle = sat.angle + Math.PI / 4;
          sat.isDeparting = true;
          sat.departX = satX;
          sat.departY = satY;
          sat.departVx = Math.cos(departAngle) * 6;
          sat.departVy = Math.sin(departAngle) * 6;
          addParticles(satX, satY, '#ffcc00', isMobileDevice ? 12 : 15);
        }
      }
    }

    for (let i = state.meteors.length - 1; i >= 0; i--) {
      const m = state.meteors[i];
      
      if (!m.tailHistory) m.tailHistory = [];
      m.tailHistory.unshift({ x: m.x, y: m.y });
      const maxTail = m.spaceType === 'comet' ? 12 : 5;
      if (m.tailHistory.length > maxTail) {
        m.tailHistory.pop();
      }
      
      const temporalSlowdown = hasActivePowerUp('speed') ? 0.4 : 1.0;
      m.x += m.vx * temporalSlowdown * limitedDelta;
      m.y += m.vy * temporalSlowdown * limitedDelta;
      
      if (m.rotation !== undefined && m.rotationSpeed !== undefined) {
        m.rotation += m.rotationSpeed * limitedDelta;
      }
      if (m.spawnGlow !== undefined && m.spawnGlow > 0) {
        m.spawnGlow -= limitedDelta;
      }
      
      // Skip collision detection during explosion
      if (state.explosionActive) continue;
      
      let satelliteBlocked = false;
      for (let j = state.orbitingSatellites.length - 1; j >= 0; j--) {
        const sat = state.orbitingSatellites[j];
        if (sat.isDeparting) continue;
        
        const satX = state.truck.x + Math.cos(sat.angle) * sat.orbitRadius;
        const satY = state.truck.y + Math.sin(sat.angle) * sat.orbitRadius;
        const satSize = 15;
        
        const dx = m.x - satX;
        const dy = m.y - satY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < m.size + satSize) {
          addParticles(m.x, m.y, '#00ffff', 25);
          addParticles(satX, satY, '#ffcc00', 10);
          
          if (m.isBoss && m.health) {
            m.health--;
            if (m.health <= 0) {
              state.meteors.splice(i, 1);
              state.waveKillCount++;
              state.score += 50;
              setScore(state.score);
              setGameTime(state.gameTime);
            }
          } else {
            state.meteors.splice(i, 1);
            if (!m.isBoss) state.waveKillCount++;
          }
          satelliteBlocked = true;
          playSuccess();
          break;
        }
      }
      
      if (satelliteBlocked) continue;

      if (checkCollision(state.truck, m)) {
        if (hasActivePowerUp('shield')) {
          addParticles(m.x, m.y, '#00ffff', 20);
          
          if (m.isBoss && m.health) {
            m.health--;
            if (m.health <= 0) {
              state.meteors.splice(i, 1);
              state.waveKillCount++;
              state.score += 50;
              setScore(state.score);
              setGameTime(state.gameTime);
            }
          } else {
            state.meteors.splice(i, 1);
            if (!m.isBoss) state.waveKillCount++;
          }
          
          const shieldIndex = state.activePowerUps.findIndex(p => p.type === 'shield');
          if (shieldIndex >= 0) {
            state.activePowerUps.splice(shieldIndex, 1);
            setActivePowerUps([...state.activePowerUps]);
          }
          playSuccess();
        } else {
          spawnTruckExplosion(state.truck.x, state.truck.y);
          
          // Stop magnet power-up and sound immediately when truck is destroyed
          const magnetIndex = state.activePowerUps.findIndex(p => p.type === 'magnet');
          if (magnetIndex >= 0) {
            state.activePowerUps.splice(magnetIndex, 1);
            state.magnetMultiplier = 1.0;
            const { stopMagnetHum } = useAudio.getState();
            stopMagnetHum();
          }
          
          const { playDestruction } = useAudio.getState();
          playDestruction();
          
          if (state.score > highScore) {
            const newHighScore = state.score;
            setHighScore(newHighScore);
            setLocalStorage('spaceTrashHigh', newHighScore);
          }
        }
      } else if (m.x < -50 || m.x > CANVAS_WIDTH + 50 || m.y < -50 || m.y > CANVAS_HEIGHT + 50) {
        state.meteors.splice(i, 1);
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * limitedDelta;
      p.y += p.vy * limitedDelta;
      p.life -= limitedDelta;
      p.vx *= Math.pow(0.98, limitedDelta);
      p.vy *= Math.pow(0.98, limitedDelta);
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    // Update explosion particles
    for (let i = state.explosionParticles.length - 1; i >= 0; i--) {
      const ep = state.explosionParticles[i];
      ep.x += ep.vx * limitedDelta;
      ep.y += ep.vy * limitedDelta;
      ep.life -= limitedDelta;
      // No deceleration for truck pieces - constant velocity
      if (ep.type === 'fire') {
        ep.vx *= Math.pow(0.95, limitedDelta);
        ep.vy *= Math.pow(0.95, limitedDelta);
        ep.vy += 0.1 * limitedDelta; // slight gravity for fire
      }
      // Add subtle rotation
      if (ep.rotation !== undefined && ep.rotationSpeed !== undefined) {
        ep.rotation += (0.05 + Math.random() * 0.1) * limitedDelta;
      }
      // Remove truck pieces when off-screen
      if (ep.type === 'truck' && (ep.x < -50 || ep.x > CANVAS_WIDTH + 50 || ep.y < -50 || ep.y > CANVAS_HEIGHT + 50)) {
        state.explosionParticles.splice(i, 1);
      } else if (ep.life <= 0) {
        state.explosionParticles.splice(i, 1);
      }
    }

    // Stop explosion after 2 seconds
    if (state.explosionActive && Date.now() - state.explosionStartTime > 2000) {
      state.explosionActive = false;
      state.explosionParticles = [];
      
      // Check if we have lives remaining
      if (state.livesRemaining > 1) {
        // Lose a life and respawn
        state.livesRemaining--;
        setLivesRemaining(state.livesRemaining);
        state.isRespawning = true;
        setIsRespawning(true);
        
        // Start respawn sequence after 1.5 seconds
        setTimeout(() => {
          respawnTruck();
        }, 1500);
      } else {
        // No lives left - game over
        state.livesRemaining = 0;
        setLivesRemaining(0);
        state.gameOver = true;
        
        // Stop magnet power-up and sound if active
        const magnetIndex = state.activePowerUps.findIndex(p => p.type === 'magnet');
        if (magnetIndex >= 0) {
          state.activePowerUps.splice(magnetIndex, 1);
          state.magnetMultiplier = 1.0;
          const { stopMagnetHum } = useAudio.getState();
          stopMagnetHum();
        }
        
        const randomRoast = ROAST_MESSAGES[Math.floor(Math.random() * ROAST_MESSAGES.length)];
        setRoastMessage(randomRoast);
        setGameOver(true);
        // Show meteor impact video first, then score submit
        setShowMeteorImpactVideo(true);
      }
    }
  };

  const respawnTruck = () => {
    const state = gameStateRef.current;
    
    // Stop magnet power-up and sound if active
    const magnetIndex = state.activePowerUps.findIndex(p => p.type === 'magnet');
    if (magnetIndex >= 0) {
      state.activePowerUps.splice(magnetIndex, 1);
      state.magnetMultiplier = 1.0;
      const { stopMagnetHum } = useAudio.getState();
      stopMagnetHum();
    }
    
    // Respawn truck at center with 50% of previous size (minimum 20)
    const newSize = Math.max(20, state.truck.size * 0.5);
    state.truck = { 
      x: CANVAS_WIDTH / 2, 
      y: CANVAS_HEIGHT / 2, 
      size: newSize,
      prevX: CANVAS_WIDTH / 2 
    };
    setTruckSize(newSize);
    
    // Clear hazards but preserve score, wave progress, and power-ups
    state.debris = [];
    state.meteors = [];
    state.particles = [];
    state.powerUps = [];
    state.trashParticles = [];
    state.empBlastActive = false;
    state.empBlastRadius = 0;
    
    // Reset boss spawned flag since we cleared all meteors
    // This allows a new boss to spawn if wave conditions are met
    state.bossSpawned = false;
    state.maxPowerTriggeredThisLife = false;
    
    // Spawn initial debris to avoid empty field after respawn
    for (let i = 0; i < 5; i++) {
      const { x, y } = getEdgeSpawnPosition();
      const vel = getInwardVelocity(x, y, 0.5, 1.5, false);
      state.debris.push({
        x,
        y,
        size: 8 + Math.random() * 10,
        vx: vel.vx,
        vy: vel.vy,
        color: '#666666',
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.05,
        spawnGlow: 30,
      });
    }
    
    // End respawn state
    state.isRespawning = false;
    setIsRespawning(false);
  };

  const drawPlanet = (ctx: CanvasRenderingContext2D) => {
    const planetX = CANVAS_WIDTH + 80;
    const planetY = CANVAS_HEIGHT + 100;
    const planetRadius = 350;
    const time = Date.now() * 0.0001;
    
    ctx.save();
    
    // COMPLETELY OPAQUE planet base - blocks all stars with no transparency
    ctx.globalAlpha = 1.0;
    ctx.beginPath();
    ctx.arc(planetX, planetY, planetRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#050a10';
    ctx.fill();
    
    // Clip all planet graphics to stay within the circle
    ctx.beginPath();
    ctx.arc(planetX, planetY, planetRadius, 0, Math.PI * 2);
    ctx.clip();
    
    // Earth-like ocean - bright blue
    ctx.fillStyle = '#1a5490';
    ctx.fillRect(planetX - planetRadius, planetY - planetRadius, planetRadius * 2, planetRadius * 2);
    
    // Ocean depth variation
    const oceanShade = ctx.createRadialGradient(
      planetX - planetRadius * 0.3, planetY - planetRadius * 0.3, 0,
      planetX, planetY, planetRadius
    );
    oceanShade.addColorStop(0, '#2575b8');
    oceanShade.addColorStop(0.5, '#1a5490');
    oceanShade.addColorStop(1, '#0d3a66');
    ctx.fillStyle = oceanShade;
    ctx.fillRect(planetX - planetRadius, planetY - planetRadius, planetRadius * 2, planetRadius * 2);
    
    // North America
    ctx.fillStyle = '#4a8a3a';
    ctx.beginPath();
    ctx.moveTo(planetX - planetRadius * 0.45, planetY - planetRadius * 0.25);
    ctx.lineTo(planetX - planetRadius * 0.42, planetY - planetRadius * 0.38);
    ctx.lineTo(planetX - planetRadius * 0.35, planetY - planetRadius * 0.4);
    ctx.lineTo(planetX - planetRadius * 0.3, planetY - planetRadius * 0.32);
    ctx.lineTo(planetX - planetRadius * 0.28, planetY - planetRadius * 0.2);
    ctx.lineTo(planetX - planetRadius * 0.32, planetY - planetRadius * 0.12);
    ctx.lineTo(planetX - planetRadius * 0.4, planetY - planetRadius * 0.15);
    ctx.closePath();
    ctx.fill();
    
    // South America
    ctx.fillStyle = '#4a8a3a';
    ctx.beginPath();
    ctx.moveTo(planetX - planetRadius * 0.35, planetY - planetRadius * 0.05);
    ctx.lineTo(planetX - planetRadius * 0.32, planetY - planetRadius * 0.12);
    ctx.lineTo(planetX - planetRadius * 0.28, planetY - planetRadius * 0.08);
    ctx.lineTo(planetX - planetRadius * 0.25, planetY + planetRadius * 0.15);
    ctx.lineTo(planetX - planetRadius * 0.32, planetY + planetRadius * 0.12);
    ctx.lineTo(planetX - planetRadius * 0.35, planetY + planetRadius * 0.02);
    ctx.closePath();
    ctx.fill();
    
    // Europe and Africa
    ctx.fillStyle = '#4a8a3a';
    ctx.beginPath();
    ctx.moveTo(planetX - planetRadius * 0.05, planetY - planetRadius * 0.3);
    ctx.lineTo(planetX + planetRadius * 0.02, planetY - planetRadius * 0.32);
    ctx.lineTo(planetX + planetRadius * 0.08, planetY - planetRadius * 0.25);
    ctx.lineTo(planetX + planetRadius * 0.1, planetY - planetRadius * 0.15);
    ctx.lineTo(planetX + planetRadius * 0.08, planetY + planetRadius * 0.02);
    ctx.lineTo(planetX + planetRadius * 0.05, planetY + planetRadius * 0.15);
    ctx.lineTo(planetX - planetRadius * 0.02, planetY + planetRadius * 0.25);
    ctx.lineTo(planetX - planetRadius * 0.08, planetY + planetRadius * 0.15);
    ctx.lineTo(planetX - planetRadius * 0.1, planetY - planetRadius * 0.05);
    ctx.closePath();
    ctx.fill();
    
    // Asia (large eastern continent)
    ctx.fillStyle = '#4a8a3a';
    ctx.beginPath();
    ctx.moveTo(planetX + planetRadius * 0.08, planetY - planetRadius * 0.25);
    ctx.lineTo(planetX + planetRadius * 0.25, planetY - planetRadius * 0.3);
    ctx.lineTo(planetX + planetRadius * 0.32, planetY - planetRadius * 0.15);
    ctx.lineTo(planetX + planetRadius * 0.35, planetY + planetRadius * 0.05);
    ctx.lineTo(planetX + planetRadius * 0.2, planetY + planetRadius * 0.15);
    ctx.lineTo(planetX + planetRadius * 0.08, planetY + planetRadius * 0.1);
    ctx.closePath();
    ctx.fill();
    
    // Australia
    ctx.fillStyle = '#4a8a3a';
    ctx.beginPath();
    ctx.moveTo(planetX + planetRadius * 0.28, planetY + planetRadius * 0.1);
    ctx.lineTo(planetX + planetRadius * 0.32, planetY + planetRadius * 0.08);
    ctx.lineTo(planetX + planetRadius * 0.35, planetY + planetRadius * 0.15);
    ctx.lineTo(planetX + planetRadius * 0.32, planetY + planetRadius * 0.2);
    ctx.closePath();
    ctx.fill();
    
    // Antarctica (south polar ice)
    ctx.fillStyle = '#e8f0f8';
    ctx.beginPath();
    ctx.arc(planetX, planetY + planetRadius * 0.75, planetRadius * 0.22, 0, Math.PI * 2);
    ctx.fill();
    
    // Arctic ice (north polar)
    ctx.fillStyle = '#e8f0f8';
    ctx.beginPath();
    ctx.arc(planetX, planetY - planetRadius * 0.75, planetRadius * 0.18, 0, Math.PI * 2);
    ctx.fill();
    
    // Realistic cloud cover - FULLY OPAQUE WHITE CLOUDS
    const cloudBands = [
      { y: -0.4, opacity: 0.75, width: 0.7, height: 0.06 },
      { y: -0.15, opacity: 0.65, width: 0.5, height: 0.045 },
      { y: 0.1, opacity: 0.7, width: 0.6, height: 0.055 },
      { y: 0.35, opacity: 0.6, width: 0.45, height: 0.04 },
    ];
    
    cloudBands.forEach((band, i) => {
      const drift = Math.sin(time * 1.2 + i * 1.5) * 0.02;
      const cy = planetY + band.y * planetRadius;
      
      // Multiple cloud wisps per band
      for (let w = 0; w < 4; w++) {
        const wx = planetX + (drift + (w - 1.5) * 0.15 - 0.1) * planetRadius;
        const ww = band.width * (0.6 + w * 0.1) * planetRadius * 0.4;
        const wh = band.height * planetRadius * (0.8 + Math.sin(w + i) * 0.2);
        
        const cloudGrad = ctx.createRadialGradient(wx, cy, 0, wx, cy, ww);
        cloudGrad.addColorStop(0, `#e8f0f8`);
        cloudGrad.addColorStop(0.4, `#d4e5f0`);
        cloudGrad.addColorStop(0.7, `#c8dfe8`);
        cloudGrad.addColorStop(1, `#b8d8e0`);
        ctx.fillStyle = cloudGrad;
        ctx.beginPath();
        ctx.ellipse(wx, cy + w * 3, ww, wh, (w - 1) * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    
    // Day/night terminator - solid dark overlay (OPAQUE)
    const termGrad = ctx.createLinearGradient(
      planetX - planetRadius * 0.6, planetY - planetRadius * 0.2,
      planetX + planetRadius * 0.5, planetY + planetRadius * 0.3
    );
    termGrad.addColorStop(0, '#020204');
    termGrad.addColorStop(0.48, 'transparent');
    termGrad.addColorStop(0.52, '#050a14');
    termGrad.addColorStop(0.58, '#0a1428');
    termGrad.addColorStop(0.68, '#0d1a32');
    termGrad.addColorStop(0.85, '#10223c');
    termGrad.addColorStop(1, '#132840');
    ctx.fillStyle = termGrad;
    ctx.fillRect(planetX - planetRadius, planetY - planetRadius, planetRadius * 2, planetRadius * 2);
    
    // City lights on night side (solid color)
    const nightX = planetX + planetRadius * 0.25;
    const nightY = planetY + planetRadius * 0.1;
    for (let c = 0; c < 5; c++) {
      const cx = nightX + (Math.sin(c * 2.1) * 0.15) * planetRadius;
      const cy = nightY + (Math.cos(c * 1.7) * 0.12) * planetRadius;
      ctx.fillStyle = `#ffdc96`;
      ctx.beginPath();
      ctx.arc(cx, cy, 2 + c * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.restore();
    ctx.globalAlpha = 1.0;
    
    // Shadow/glow around planet edge (DARK SOLID SHADOW)
    ctx.save();
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.beginPath();
    ctx.arc(planetX, planetY, planetRadius, 0, Math.PI * 2);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    const state = gameStateRef.current;
    
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Deep space background gradient
    const spaceGrad = ctx.createRadialGradient(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 0, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_WIDTH * 0.8);
    spaceGrad.addColorStop(0, '#0a0a12');
    spaceGrad.addColorStop(0.5, '#050508');
    spaceGrad.addColorStop(1, '#020204');
    ctx.fillStyle = spaceGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // PARALLAX BACKGROUND LAYERS - DRAWN FIRST FOR DEPTH
    const time = Date.now() * 0.001;
    const offset1 = scrollOffsetRef.current; // -0.2 px/frame
    const offset2 = scrollOffsetRef.current * 0.5; // -0.1 px/frame
    const offset3 = scrollOffsetRef.current * 0.25; // -0.05 px/frame
    
    // Layer 3: Distant galaxies (faintest, slowest)
    parallaxGalaxiesRef.current.forEach((galaxy) => {
      const wrappedX = (galaxy.x + offset3) % (CANVAS_WIDTH * 2);
      const x = wrappedX < 0 ? wrappedX + CANVAS_WIDTH * 2 : wrappedX;
      
      const galaxyGrad = ctx.createRadialGradient(x, galaxy.y, 0, x, galaxy.y, galaxy.size);
      galaxyGrad.addColorStop(0, galaxy.color);
      galaxyGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = galaxyGrad;
      ctx.beginPath();
      ctx.arc(x, galaxy.y, galaxy.size, 0, Math.PI * 2);
      ctx.fill();
    });
    
    // Layer 2: Parallax nebula clouds (slower)
    parallaxNebulaRef.current.forEach((nebula) => {
      const wrappedX = (nebula.x + offset2) % (CANVAS_WIDTH * 2);
      const x = wrappedX < 0 ? wrappedX + CANVAS_WIDTH * 2 : wrappedX;
      
      ctx.save();
      ctx.translate(x, nebula.y);
      ctx.rotate(nebula.rotation + time * 0.0005);
      
      const nebulaGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, nebula.rx);
      nebulaGrad.addColorStop(0, nebula.color);
      nebulaGrad.addColorStop(0.5, nebula.color.replace(/[\d.]+\)$/, (nebula.alpha * 0.5) + ')'));
      nebulaGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = nebulaGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, nebula.rx, nebula.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    
    // Layer 1: Parallax deep stars (fastest scroll, twinkling)
    parallaxStarsRef.current.forEach((star) => {
      const wrappedX = (star.x + offset1) % (CANVAS_WIDTH * 2);
      const x = wrappedX < 0 ? wrappedX + CANVAS_WIDTH * 2 : wrappedX;
      
      const twinkle = 0.5 + 0.5 * Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
      const alpha = star.brightness * twinkle;
      
      ctx.beginPath();
      ctx.arc(x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220, 230, 255, ${alpha})`;
      ctx.fill();
    });
    
    // Nebula clouds - drawn first for depth
    nebulaRef.current.forEach((nebula) => {
      ctx.save();
      ctx.translate(nebula.x, nebula.y);
      ctx.rotate(nebula.rotation + time * 0.002);
      
      const nebulaGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, nebula.rx);
      nebulaGrad.addColorStop(0, nebula.color);
      nebulaGrad.addColorStop(0.4, nebula.color.replace(/[\d.]+\)$/, (nebula.alpha * 0.6) + ')'));
      nebulaGrad.addColorStop(0.7, nebula.color.replace(/[\d.]+\)$/, (nebula.alpha * 0.3) + ')'));
      nebulaGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      
      ctx.fillStyle = nebulaGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, nebula.rx, nebula.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Stars with twinkling - DRAWN BEFORE PLANET SO PLANET IS ON TOP
    starsRef.current.forEach((star) => {
      const twinkle = 0.5 + 0.5 * Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
      const alpha = star.brightness * (0.5 + twinkle * 0.5);
      
      // Star glow (toned down)
      ctx.shadowColor = 'rgba(200, 220, 255, 0.4)';
      ctx.shadowBlur = star.size > 1 ? 2 : 1;
      
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220, 230, 255, ${alpha})`;
      ctx.fill();
      ctx.shadowBlur = 0;
      
      // Sparkle rays for bright stars
      if (star.size > 1.5 && twinkle > 0.75) {
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.25})`;
        ctx.fillRect(star.x - 4, star.y - 0.3, 8, 0.6);
        ctx.fillRect(star.x - 0.3, star.y - 4, 0.6, 8);
      }
    });

    drawPlanet(ctx);

    state.debris.forEach((d) => {
      const bobOffset = d.bobOffset || 0;
      const bobAmount = Math.sin((Date.now() * 0.003) + bobOffset) * 3;
      const drawY = d.y + bobAmount;
      const rotation = d.rotation || 0;
      const trashType = d.trashType || getTrashType(d.size);
      
      const wobbleOffset = d.wobbleOffset || 0;
      const wobbleSpeed = d.wobbleSpeed || 1;
      const wobble = 0.95 + Math.sin((Date.now() * 0.004 * wobbleSpeed) + wobbleOffset) * 0.08;
      
      if (d.spawnGlow && d.spawnGlow > 0) {
        ctx.save();
        ctx.shadowColor = 'rgba(136, 255, 136, 0.8)';
        ctx.shadowBlur = 12 + (d.spawnGlow / 30) * 8;
        ctx.beginPath();
        ctx.arc(d.x, drawY, d.size * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(136, 255, 136, ${d.spawnGlow / 60})`;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.restore();
      }
      
      if (trashType === 'bottle') {
        drawWaterBottle(ctx, d.x, drawY, d.size, d.color, rotation, wobble);
      } else if (trashType === 'bag') {
        drawPlasticBag(ctx, d.x, drawY, d.size, d.color, rotation, wobble);
      } else {
        drawMetalCan(ctx, d.x, drawY, d.size, d.color, rotation, wobble);
      }
    });

    state.meteors.forEach((m) => {
      const rotation = m.rotation || 0;
      const rockShape = m.rockShape || generateRockShape(8);
      const spaceType = m.spaceType || 'meteor';
      
      if (m.spawnGlow && m.spawnGlow > 0) {
        ctx.save();
        const glowColor = spaceType === 'comet' ? '#66ffff' : '#ff6644';
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 16 + (m.spawnGlow / 40) * 12;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 1.8, 0, Math.PI * 2);
        const alpha = m.spawnGlow / 80;
        ctx.fillStyle = spaceType === 'comet' 
          ? `rgba(102, 255, 255, ${alpha})` 
          : `rgba(255, 102, 68, ${alpha})`;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.restore();
      }
      
      if (spaceType === 'comet') {
        drawCometTail(ctx, m, 12);
        drawComet(ctx, m.x, m.y, m.size, rotation);
      } else {
        drawMeteorTail(ctx, m, 5);
        drawAsteroid(ctx, m.x, m.y, m.size, rotation, rockShape, m.isBoss || false);
      }
      
      if (m.isBoss) {
        ctx.strokeStyle = '#ff00ff';
        ctx.lineWidth = 3;
        ctx.shadowColor = 'rgba(255, 0, 255, 0.8)';
        ctx.shadowBlur = 12;
        ctx.setLineDash([10, 5]);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size + 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;
        
        if (m.health) {
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 16px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = '#000';
          ctx.shadowBlur = 4;
          ctx.fillText(`HP: ${m.health}`, m.x, m.y);
          ctx.shadowBlur = 0;
        }
      }
    });

    state.powerUps.forEach((p) => {
      const powerUpColors: { [key: string]: string } = {
        shield: '#00ffff',
        speed: '#9966ff',
        magnet: '#ff00ff',
        emp: '#00ffc8',
      };
      
      if (p.spawnGlow && p.spawnGlow > 0) {
        ctx.save();
        ctx.shadowColor = powerUpColors[p.type] || '#00ffc8';
        ctx.shadowBlur = 12 + (p.spawnGlow / 30) * 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.spawnGlow / 60})`;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.restore();
      }
      
      if (p.isFlyingSaucer) {
        drawFlyingSaucer(ctx, p.x, p.y, p.saucerRotation || 0, p.size);
      } else if (p.isSatellite) {
        drawSatellite(ctx, p.x, p.y, p.satelliteRotation || 0, p.size);
      } else {
        ctx.save();
        ctx.shadowColor = powerUpColors[p.type];
        ctx.shadowBlur = 10;
        
        const powerGradient = ctx.createRadialGradient(p.x - 3, p.y - 3, 0, p.x, p.y, p.size);
        powerGradient.addColorStop(0, '#ffffff');
        powerGradient.addColorStop(0.3, powerUpColors[p.type]);
        powerGradient.addColorStop(1, p.type === 'speed' ? '#4422aa' : '#880088');
        
        ctx.fillStyle = powerGradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        if (p.type === 'speed') {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - p.size * 0.35);
          ctx.lineTo(p.x, p.y);
          ctx.lineTo(p.x + p.size * 0.25, p.y + p.size * 0.15);
          ctx.stroke();
        } else if (p.type === 'magnet') {
          // Draw car battery icon
          const batteryWidth = p.size * 1.2;
          const batteryHeight = p.size * 1.5;
          const batteryX = p.x - batteryWidth / 2;
          const batteryY = p.y - batteryHeight / 2;
          
          // Main battery body (dark)
          ctx.fillStyle = '#1a1a1a';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.rect(batteryX, batteryY, batteryWidth, batteryHeight);
          ctx.fill();
          ctx.stroke();
          
          // Positive terminal (top right, red)
          ctx.fillStyle = '#ff3333';
          ctx.beginPath();
          ctx.rect(p.x + batteryWidth * 0.2, batteryY - 5, p.size * 0.35, 6);
          ctx.fill();
          ctx.stroke();
          
          // Negative terminal (top left, black/blue)
          ctx.fillStyle = '#0033ff';
          ctx.beginPath();
          ctx.rect(p.x - batteryWidth * 0.55, batteryY - 5, p.size * 0.35, 6);
          ctx.fill();
          ctx.stroke();
          
          // Battery charge indicator inside
          ctx.fillStyle = 'rgba(255, 255, 0, 0.5)';
          const chargeHeight = (batteryHeight - 4) * 0.7;
          ctx.fillRect(batteryX + 2, batteryY + batteryHeight - chargeHeight - 2, batteryWidth - 4, chargeHeight);
        }
        
        ctx.shadowBlur = 0;
        ctx.restore();
      }
    });

    state.particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = p.life / 30;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    (state.trashParticles || []).forEach((tp) => {
      ctx.save();
      ctx.globalAlpha = tp.life / 30;
      ctx.fillStyle = tp.color;
      ctx.beginPath();
      ctx.arc(tp.x, tp.y, tp.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Draw explosion particles
    state.explosionParticles.forEach((ep) => {
      ctx.save();
      const alphaFade = Math.max(0, ep.life / ep.maxLife);
      
      if (ep.type === 'fire') {
        // Fire particles with glow
        ctx.globalAlpha = alphaFade * 0.8;
        ctx.fillStyle = ep.color;
        ctx.shadowColor = ep.color;
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, ep.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (ep.type === 'shard') {
        // Metal shards as rotating small rectangles
        ctx.globalAlpha = alphaFade * 0.9;
        ctx.fillStyle = ep.color;
        ctx.save();
        ctx.translate(ep.x, ep.y);
        ctx.rotate(ep.rotation || 0);
        ctx.fillRect(-2, -1, 4, 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(-2, -1, 4, 2);
        ctx.restore();
      } else if (ep.type === 'truck') {
        // Truck body pieces flying apart
        ctx.globalAlpha = alphaFade * 0.85;
        ctx.fillStyle = ep.color;
        ctx.save();
        ctx.translate(ep.x, ep.y);
        ctx.rotate(ep.rotation || 0);
        const w = ep.width || 10;
        const h = ep.height || 8;
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.strokeStyle = '#555555';
        ctx.lineWidth = 1;
        ctx.strokeRect(-w / 2, -h / 2, w, h);
        ctx.restore();
      } else if (ep.type === 'shockwave') {
        // Expanding cyan shockwave ring with glow
        const progress = 1 - (ep.life / ep.maxLife);
        const shockRadius = progress * 200;
        ctx.globalAlpha = (1 - progress) * 0.8;
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 5;
        ctx.shadowColor = 'rgba(0, 255, 255, 1)';
        ctx.shadowBlur = 30;
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, Math.max(0, shockRadius), 0, Math.PI * 2);
        ctx.stroke();
      }
      
      ctx.restore();
    });

    if (hasActivePowerUp('magnet')) {
      const magnetRadius = 100 * state.magnetMultiplier;
      const numBolts = 8;
      
      // Draw electric arcs
      for (let i = 0; i < numBolts; i++) {
        const angle = (i / numBolts) * Math.PI * 2 + state.gameTime * 0.05;
        const jitter = Math.sin(state.gameTime * 0.15 + i) * 15;
        
        ctx.strokeStyle = `rgba(150, 100, 255, ${0.1815 + Math.sin(state.gameTime * 0.1 + i) * 0.121})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(state.truck.x, state.truck.y);
        
        // Create jagged electric line to edge
        const steps = 5;
        for (let s = 1; s <= steps; s++) {
          const progress = s / steps;
          const radius = magnetRadius * progress;
          const randomOffset = (Math.sin(state.gameTime * 0.2 + i * s) * 8);
          const x = state.truck.x + Math.cos(angle) * radius + randomOffset;
          const y = state.truck.y + Math.sin(angle) * radius + randomOffset;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      
      // Subtle inner glow circle
      ctx.strokeStyle = 'rgba(150, 100, 255, 0.0968)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(state.truck.x, state.truck.y, magnetRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Don't draw truck if explosion is active
    if (!state.explosionActive) {
      drawSpaceDumpTruck(
        ctx,
        state.truck.x,
        state.truck.y,
        state.truck.size,
        hasActivePowerUp('magnet'),
        (state.orbitingSatellites?.length || 0) > 0 || hasActivePowerUp('shield')
      );
    }
    
    (state.orbitingSatellites || []).forEach((sat) => {
      if (sat.isDeparting) {
        sat.trail.forEach((t, idx) => {
          ctx.save();
          ctx.globalAlpha = t.alpha * 0.5;
          ctx.fillStyle = '#ffcc00';
          ctx.beginPath();
          ctx.arc(t.x, t.y, 4 - (idx * 0.2), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
        
        drawSatellite(ctx, sat.departX, sat.departY, sat.rotation, 12);
      } else {
        const satX = state.truck.x + Math.cos(sat.angle) * sat.orbitRadius;
        const satY = state.truck.y + Math.sin(sat.angle) * sat.orbitRadius;
        
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(state.truck.x, state.truck.y, sat.orbitRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        
        ctx.save();
        ctx.shadowColor = 'rgba(0, 255, 255, 0.8)';
        ctx.shadowBlur = 8;
        drawSatellite(ctx, satX, satY, sat.rotation, 15);
        ctx.shadowBlur = 0;
        ctx.restore();
        
        if (sat.duration < 120) {
          ctx.save();
          ctx.globalAlpha = 0.5 + Math.sin(Date.now() * 0.02) * 0.3;
          ctx.fillStyle = '#ffcc00';
          ctx.font = 'bold 10px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(Math.ceil(sat.duration / 60) + 's', satX, satY - 20);
          ctx.restore();
        }
      }
    });

    if (hasActivePowerUp('shield')) {
      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 3;
      ctx.shadowColor = 'rgba(0, 255, 255, 0.8)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(state.truck.x, state.truck.y, state.truck.size * 1.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Draw EMP blast wave effect
    if (state.empBlastActive && state.empBlastRadius > 0) {
      const progress = state.empBlastRadius / state.empBlastMaxRadius;
      const alpha = 1 - progress;
      
      // Initial white flash for first 20% of blast
      if (progress < 0.2) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${(1 - progress / 0.2) * 0.6})`;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.restore();
      }
      
      // Multiple expanding rings
      for (let i = 0; i < 3; i++) {
        const ringRadius = state.empBlastRadius - i * 30;
        if (ringRadius > 0) {
          ctx.save();
          ctx.strokeStyle = `rgba(0, 255, 200, ${alpha * (1 - i * 0.25) * 1.3})`;
          ctx.lineWidth = 5 - i;
          ctx.shadowColor = 'rgba(0, 255, 200, 1)';
          ctx.shadowBlur = 25 - i * 8;
          ctx.beginPath();
          ctx.arc(state.truck.x, state.truck.y, ringRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
      
      // Inner glow at center
      ctx.save();
      const glowGrad = ctx.createRadialGradient(
        state.truck.x, state.truck.y, 0,
        state.truck.x, state.truck.y, 80
      );
      glowGrad.addColorStop(0, `rgba(0, 255, 200, ${alpha * 1.2})`);
      glowGrad.addColorStop(0.5, `rgba(0, 255, 200, ${alpha * 0.6})`);
      glowGrad.addColorStop(1, 'rgba(0, 255, 200, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(state.truck.x, state.truck.y, 80, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

  };

  const gameLoop = (time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    update(time);
    draw(ctx);

    gameStateRef.current.animationId = requestAnimationFrame(gameLoop);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const state = gameStateRef.current;
    if (state.explosionActive) return;
    if (isPausedRef.current) return;
    
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;
    
    const margin = 40;
    state.truck.prevX = state.truck.x;
    state.truck.x = Math.max(
      margin,
      Math.min(CANVAS_WIDTH - margin, mouseX)
    );
    state.truck.y = Math.max(
      margin,
      Math.min(CANVAS_HEIGHT - margin, mouseY)
    );
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const state = gameStateRef.current;
    if (state.explosionActive) return;
    if (isPausedRef.current) return;
    
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    
    const touchX = (touch.clientX - rect.left) * scaleX;
    const touchY = (touch.clientY - rect.top) * scaleY;
    
    const margin = 40;
    state.truck.prevX = state.truck.x;
    state.truck.x = Math.max(
      margin,
      Math.min(CANVAS_WIDTH - margin, touchX)
    );
    state.truck.y = Math.max(
      margin,
      Math.min(CANVAS_HEIGHT - margin, touchY)
    );
  };

  const handleClick = () => {
    if (gameStarted && !gameStateRef.current.gameOver) {
      activateEMP();
    }
  };

  const handleScoreSubmit = async (playerName: string) => {
    try {
      const response = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName,
          score: gameStateRef.current.score,
          wave: gameStateRef.current.currentWave,
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to submit score' }));
        throw new Error(errorData.error || 'Failed to submit score');
      }
      
      const result = await response.json();
      lastPlayerNameRef.current = playerName;
      return {
        rank: result.rank,
        isTop50: result.isTop50,
        totalScores: result.totalScores,
      };
    } catch (error) {
      console.error('Failed to submit score:', error);
      return null;
    }
  };

  const handleSkipSubmit = () => {
    setShowScoreSubmit(false);
    setShowMenu(true);
  };

  const handleTransitionVideoEnd = () => {
    setShowTransitionVideo(false);
    setShowMenu(true);
  };

  const handleMeteorImpactVideoEnd = () => {
    setShowMeteorImpactVideo(false);
    setShowMeteorSkipText(false);
    // Trigger exit story sequence instead of showing score submit directly
    setShowExitStory(true);
    setExitStoryPhase(0);
    setExitStoryText('');
    setExitStoryFading(false);
  };

  const handleMeteorImpactVideoSkip = () => {
    setShowMeteorImpactVideo(false);
    setShowMeteorSkipText(false);
    // When skipping, bypass exit story and go straight to score submit
    setShowExitStory(false);
    setShowScoreSubmit(true);
  };

  // Exit story typewriter effect
  useEffect(() => {
    if (!showExitStory) return;
    
    const currentSentence = EXIT_STORY_SENTENCES[exitStoryPhase];
    if (!currentSentence) {
      // All sentences done, show game over screen
      setShowExitStory(false);
      setShowScoreSubmit(true);
      return;
    }
    
    if (exitStoryFading) return;
    
    if (exitStoryText.length < currentSentence.length) {
      const timer = setTimeout(() => {
        setExitStoryText(currentSentence.substring(0, exitStoryText.length + 1));
      }, 50);
      return () => clearTimeout(timer);
    } else {
      const waitTimer = setTimeout(() => {
        setExitStoryFading(true);
        const fadeTimer = setTimeout(() => {
          setExitStoryFading(false);
          setExitStoryText('');
          setExitStoryPhase(prev => prev + 1);
        }, 1000);
        return () => clearTimeout(fadeTimer);
      }, 1500);
      return () => clearTimeout(waitTimer);
    }
  }, [showExitStory, exitStoryPhase, exitStoryText, exitStoryFading]);

  const handleMaxPowerVideoEnd = () => {
    setShowMaxPowerVideo(false);
    isPausedRef.current = false;
    setIsPaused(false);
    
    // Clear all existing meteors and comets
    gameStateRef.current.meteors = [];
    // Set clear timer for 3 seconds (180 frames)
    gameStateRef.current.maxPowerClearTimer = 180;
  };

  const handleLeaderboardClose = () => {
    setShowLeaderboard(false);
    if (gameOver) {
      setShowMenu(true);
    }
  };

  const resetGame = () => {
    const state = gameStateRef.current;
    state.truck = { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2, size: 20 };
    state.debris = [];
    state.meteors = [];
    state.particles = [];
    state.powerUps = [];
    state.activePowerUps = [];
    state.score = 0;
    state.nextFactIndex = 0;
    state.gameOver = false;
    state.gameTime = 0;
    state.difficultyLevel = 1;
    state.currentWave = 1;
    state.bossSpawned = false;
    state.waveKillCount = 0;
    state.wheelRotation = 0;
    state.trashParticles = [];
    state.isCollecting = false;
    state.collectTimer = 0;
    state.orbitingSatellites = [];
    state.empCharges = 0;
    state.empBlastActive = false;
    state.empBlastRadius = 0;
    state.empRecoveryTimer = 0;
    state.empSpawnedAt500 = false;
    state.lastEmpSpawnScore = 0;
    state.magnetSpawnedAt4000 = false;
    state.explosionParticles = [];
    state.explosionActive = false;
    state.explosionStartTime = 0;
    state.magnetMultiplier = 1.0;
    state.livesRemaining = INITIAL_LIVES;
    state.isRespawning = false;
    state.tenKShown = false;
    state.fiveKShown = false;
    state.maxPowerTriggeredThisLife = false;
    state.maxPowerClearTimer = 0;
    
    // Reset React state
    setScore(0);
    setGameTime(0);
    setTruckSize(20);
    setGameOver(false);
    setLivesRemaining(INITIAL_LIVES);
    setMaxPowerCount(0);
    setIsRespawning(false);
    setCurrentFact('');
    setShowFact(false);
    setIsRoast(false);
    setActivePowerUps([]);
    setCurrentWave(1);
    setShowWaveAnnouncement(false);
    setShowScoreSubmit(false);
    setShowScoreSubmitDelay(false);
    setEmpFactPopup('');
    setShowEmpFact(false);
    // Reset exit story state
    setShowExitStory(false);
    setExitStoryPhase(0);
    setExitStoryText('');
    setExitStoryFading(false);
    // Reset celebration flags so they can trigger again on next game
    setShow10kCelebration(false);
    setShow5kCelebration(false);
    setFive5kTriggered(false);
    setShowMeteorImpactVideo(false);
  };

  const STORY_SENTENCES = [
    "The year is 2195, and Earth's trash pollution has now extended into Low Earth Orbit.",
    "I've been hired by Earth's government to clean up the planet's orbital junk.",
    "They said only I have the skills necessary to save Earth!",
    "I probably shouldn't have lied on my resume..."
  ];

  const EXIT_STORY_SENTENCES = [
    "I wasn't a hero.",
    "I wasn't a soldier.",
    "I was a space garbageman who died doing what he loved!..",
    "Cleaning up other people's trash!"
  ];

  const handleStartGame = () => {
    // Resume background music if not already playing (for desktop and returning to game)
    const audioState = useAudio.getState();
    if (!audioState.isMuted) {
      audioState.resumeBackgroundMusic();
    }
    setShowMenu(false);
    // Start story intro sequence only on initial start
    if (!introShownRef.current) {
      setShowStoryIntro(true);
      setStoryPhase(0);
      setStoryText('');
      setStoryFading(false);
      introShownRef.current = true;
    } else {
      setGameStarted(true);
      resetGame();
    }
  };

  const startActualGame = () => {
    setShowStoryIntro(false);
    setGameStarted(true);
    resetGame();
  };

  // Story intro typewriter effect
  useEffect(() => {
    if (!showStoryIntro) return;
    
    const currentSentence = STORY_SENTENCES[storyPhase];
    if (!currentSentence) {
      // All sentences done, start game
      startActualGame();
      return;
    }
    
    if (storyFading) return; // Don't type while fading
    
    if (storyText.length < currentSentence.length) {
      // Typewriter effect - add one character at a time
      const timer = setTimeout(() => {
        setStoryText(currentSentence.substring(0, storyText.length + 1));
      }, 50); // 50ms per character
      return () => clearTimeout(timer);
    } else {
      // Sentence complete, wait then fade out
      const waitTimer = setTimeout(() => {
        setStoryFading(true);
        // After fade animation, move to next phase
        const fadeTimer = setTimeout(() => {
          setStoryFading(false);
          setStoryText('');
          setStoryPhase(prev => prev + 1);
        }, 1000); // 1 second fade
        return () => clearTimeout(fadeTimer);
      }, 1500); // Wait 1.5 seconds before fading
      return () => clearTimeout(waitTimer);
    }
  }, [showStoryIntro, storyPhase, storyText, storyFading]);

  // Show intro skip text after 4 seconds
  useEffect(() => {
    if (!showStoryIntro && !showExitStory) {
      setShowIntroSkipText(false);
      setShowMeteorSkipText(false);
      return;
    }
    
    if (showStoryIntro) {
      const timer = setTimeout(() => setShowIntroSkipText(true), 4000);
      return () => clearTimeout(timer);
    }
    
    if (showExitStory) {
      const timer = setTimeout(() => setShowMeteorSkipText(true), 4000);
      return () => clearTimeout(timer);
    }
  }, [showStoryIntro, showExitStory]);

  const handleSkipIntroStory = () => {
    setShowStoryIntro(false);
    setShowIntroSkipText(false);
    setGameStarted(true);
    resetGame();
  };

  const handleMenuLeaderboard = () => {
    setShowLeaderboard(true);
  };

  // Handle intro video credit text visibility
  useEffect(() => {
    if (!showIntroVideo) return;
    const timer = setTimeout(() => setShowIntroCredit(true), 1000);
    return () => clearTimeout(timer);
  }, [showIntroVideo]);

  // Handle intro video end
  const handleVideoEnd = () => {
    if (!showIntroVideo) return;
    setIntroFading(true);
    setTimeout(() => {
      setShowIntroVideo(false);
    }, 500);
  };

  // Handle skip intro
  const handleSkipIntro = () => {
    if (!showIntroVideo) return;
    setIntroFading(true);
    setTimeout(() => {
      setShowIntroVideo(false);
    }, 500);
  };

  useEffect(() => {
    if (gameStarted) {
      gameStateRef.current.animationId = requestAnimationFrame(gameLoop);
    }

    return () => {
      if (gameStateRef.current.animationId) {
        cancelAnimationFrame(gameStateRef.current.animationId);
      }
    };
  }, [gameStarted]);

  // Calculate letterbox dimensions for mobile
  const getLetterboxStyle = () => {
    if (!isMobileDevice) {
      return {
        width: '100%',
        height: '100%',
      };
    }
    // On mobile, maintain 4:3 aspect ratio (800x600) with letterboxing
    // The game will be centered with black bars
    return {
      width: '100%',
      height: '100%',
      maxWidth: 'calc(100vh * 4 / 3)', // Max width based on height to maintain 4:3
      maxHeight: 'calc(100vw * 3 / 4)', // Max height based on width to maintain 4:3
    };
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: '#000',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Letterbox container for mobile */}
      <div 
        className="game-letterbox-container"
        style={{
          ...getLetterboxStyle(),
          position: 'relative',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
      <style>{`
        @keyframes introFadeOut {
          0% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes creditFadeIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        @keyframes fadeIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.8; }
        }
        /* Mobile letterbox styles */
        @media (max-width: 768px) {
          .game-letterbox-container canvas {
            width: 100% !important;
            height: 100% !important;
            object-fit: contain;
          }
        }
      `}</style>

      {showIntroVideo && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: '#000',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 5000,
            animation: introFading ? 'introFadeOut 0.5s ease-out forwards' : 'none',
          }}
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            onEnded={handleVideoEnd}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          >
            <source src="/videos/intro.mp4" type="video/mp4" />
          </video>

          {showIntroCredit && !introFading && (
            <div
              style={{
                position: 'absolute',
                bottom: '80px',
                left: '50%',
                transform: 'translateX(-50%)',
                animation: 'creditFadeIn 1.5s ease-in-out forwards',
              }}
            >
              <p
                style={{
                  color: '#ffffff',
                  fontSize: '28px',
                  fontFamily: "'Orbitron', sans-serif",
                  fontWeight: 700,
                  margin: 0,
                  textAlign: 'center',
                  letterSpacing: '1px',
                  textShadow: `
                    0 0 20px rgba(0, 200, 255, 0.8),
                    0 0 40px rgba(0, 150, 200, 0.6),
                    0 4px 8px rgba(0, 0, 0, 0.5)
                  `,
                }}
              >
                SpaceTrashLabs presents...
              </p>
            </div>
          )}
        </div>
      )}

      {showTransitionVideo && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: '#000',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 4900,
          }}
        >
          <video
            ref={transitionVideoRef}
            autoPlay
            muted
            onEnded={handleTransitionVideoEnd}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          >
            <source src="/videos/MeteorImpactTruck.mp4" type="video/mp4" />
          </video>
        </div>
      )}

      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
        onClick={handleClick}
        style={{
          border: '1px solid #333',
          background: 'radial-gradient(circle at center, #001122 0%, #000011 100%)',
          cursor: (showScoreSubmit || showMenu) ? 'pointer' : 'none',
          touchAction: 'none',
        }}
      />
      
      {showMenu && (
        <MainMenu
          onStartGame={handleStartGame}
          isGameOver={gameOver}
          isMuted={isMuted}
          onToggleSound={toggleMute}
          onShowLeaderboard={handleMenuLeaderboard}
        />
      )}
      
      {!showMenu && !gameStateRef.current.explosionActive && (
        <GameUI
          score={score}
          gameTime={gameTime}
          highScore={highScore}
          fact={currentFact}
          showFact={showFact}
          isRoast={isRoast}
          activePowerUps={activePowerUps}
          currentWave={currentWave}
          showWaveAnnouncement={showWaveAnnouncement}
          empCharges={gameStateRef.current.empCharges}
          livesRemaining={livesRemaining}
          maxLives={MAX_LIVES}
          isMobile={isMobileDevice}
        />
      )}

      {isRespawning && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.85)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 2500,
            animation: 'fadeIn 0.3s ease-out',
          }}
        >
          <div
            style={{
              fontSize: '48px',
              fontWeight: 'bold',
              color: '#ff4466',
              textShadow: '0 0 30px rgba(255, 68, 102, 0.8), 0 0 60px rgba(255, 68, 102, 0.4)',
              marginBottom: '20px',
              animation: 'pulse 1s ease-in-out infinite',
            }}
          >
            LIFE LOST
          </div>
          <div
            style={{
              fontSize: '24px',
              color: '#88aacc',
              marginTop: '10px',
            }}
          >
            Lives remaining: {livesRemaining}
          </div>
          <div
            style={{
              fontSize: '16px',
              color: '#6080a0',
              marginTop: '20px',
            }}
          >
            Respawning...
          </div>
        </div>
      )}
      
      {isPaused && !show5kCelebration && !show10kCelebration && !showMaxPowerVideo && (
        <div style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 3000,
        }}>
          <div style={{
            background: 'rgba(0, 0, 0, 0.9)',
            border: '3px solid #ffff00',
            borderRadius: '20px',
            padding: '60px 80px',
            textAlign: 'center',
            boxShadow: '0 0 40px rgba(255, 255, 0, 0.5)',
          }}>
            <h1 style={{
              color: '#ffff00',
              fontSize: '48px',
              margin: '0 0 20px 0',
              fontWeight: 'bold',
            }}>PAUSED</h1>
            <p style={{
              color: '#ffffff',
              fontSize: '18px',
              margin: '20px 0',
            }}>Press SPACE to resume</p>
          </div>
        </div>
      )}

      {showEmpFact && (
        <div
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 2000,
            animation: `fadeInOut 3s ease-in-out forwards`,
          }}
        >
            <div
            style={{
              background: 'linear-gradient(135deg, rgba(0, 50, 100, 0.95) 0%, rgba(0, 20, 60, 0.95) 100%)',
              border: '3px solid #00ffff',
              borderRadius: '15px',
              padding: isMobileDevice ? '16px' : '30px 40px',
              maxWidth: isMobileDevice ? '73vw' : '600px',
              width: isMobileDevice ? '68vw' : 'auto',
              boxShadow: `
                0 0 30px rgba(0, 255, 255, 0.6),
                0 0 60px rgba(0, 100, 200, 0.4),
                inset 0 0 20px rgba(0, 255, 255, 0.1)
              `,
              textAlign: 'center',
            }}
          >
            <h2
              style={{
                color: '#00ffff',
                fontSize: isMobileDevice ? '24px' : '36px',
                fontFamily: "'Arial Black', Arial, sans-serif",
                fontWeight: 900,
                marginBottom: '15px',
                textShadow: '0 0 15px rgba(0, 255, 255, 0.8)',
                letterSpacing: '2px',
                textAlign: 'center',
                margin: '0 auto 15px auto',
                whiteSpace: isMobileDevice ? 'normal' : 'nowrap',
              }}
            >
              ⚡ EMP DEPLOYED! ⚡
            </h2>
            <p
              style={{
                color: '#ccddff',
                fontSize: isMobileDevice ? '18px' : '24px',
                fontFamily: 'Arial, sans-serif',
                lineHeight: '1.6',
                margin: 0,
                textShadow: '0 0 10px rgba(0, 150, 255, 0.3)',
              }}
            >
              {empFactPopup}
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInOut {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
          10% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          90% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
        }
      `}</style>

      {showScoreSubmit && (
        <ScoreSubmit
          score={score}
          gameTime={gameTime}
          wave={currentWave}
          roast={roastMessage}
          onSubmit={handleScoreSubmit}
          onSkip={handleSkipSubmit}
          onTryAgain={() => {
            resetGame();
            setShowScoreSubmit(false);
            setShowMenu(false);
            setGameStarted(true);
          }}
        />
      )}

      {showLeaderboard && (
        <Leaderboard onClose={handleLeaderboardClose} playerName={lastPlayerNameRef.current} />
      )}

      {show5kCelebration && (
        <div 
          onClick={() => {
            setShow5kCelebration(false);
            isPausedRef.current = false;
            setIsPaused(false);
            // Clear all existing meteors and comets
            gameStateRef.current.meteors = [];
            // Set clear timer for 3 seconds (180 frames at 60fps)
            gameStateRef.current.maxPowerClearTimer = 180;
          }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.85)',
            zIndex: 9000,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            cursor: 'pointer',
            animation: 'fadeIn 0.5s ease-out'
          }}
        >
          {/* Confetti/Fireworks simulation */}
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'hidden' }}>
            {[...Array(40)].map((_, i) => (
              <div 
                key={i}
                style={{
                  position: 'absolute',
                  top: '-5%',
                  left: `${Math.random() * 100}%`,
                  width: '8px',
                  height: '8px',
                  background: `hsl(${Math.random() * 360}, 100%, 70%)`,
                  borderRadius: '50%',
                  boxShadow: '0 0 10px currentColor',
                  animation: `rainDown ${2.5 + Math.random() * 2.5}s linear infinite`,
                  animationDelay: `${Math.random() * 3}s`
                }}
              />
            ))}
          </div>

          {/* Styled Box Container */}
          <div style={{
            background: 'rgba(10, 20, 30, 0.95)',
            border: '3px solid #00ffff',
            borderRadius: '20px',
            padding: isMobileDevice ? '30px 20px' : '50px 40px',
            maxWidth: '90%',
            width: '600px',
            textAlign: 'center',
            boxShadow: '0 0 30px rgba(0, 255, 255, 0.4), inset 0 0 15px rgba(0, 255, 255, 0.2)',
            position: 'relative',
            zIndex: 9001,
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            <h2 style={{
              fontSize: isMobileDevice ? '2rem' : '3.5rem',
              color: '#00ffff',
              textShadow: '0 0 15px rgba(0,255,255,0.7)',
              fontWeight: 'bold',
              fontFamily: '"Inter", sans-serif',
              margin: 0,
              lineHeight: 1.2
            }}>
              Wow, 5,000 Points!
            </h2>
            <p style={{
              fontSize: isMobileDevice ? '1.2rem' : '1.8rem',
              color: '#fff',
              maxWidth: '800px',
              textShadow: '0 0 10px rgba(255,255,255,0.3)',
              margin: 0,
              lineHeight: 1.4
            }}>
              You're less trash than the junk you're collecting - keep going!
            </p>
            <div style={{
              marginTop: '10px',
              fontSize: '0.9rem',
              color: 'rgba(0, 255, 255, 0.6)',
              letterSpacing: '2px',
              textTransform: 'uppercase'
            }}>
              Click to continue
            </div>
          </div>
          
          <style>{`
            @keyframes rainDown {
              0% { transform: translateY(0) rotate(0deg); opacity: 1; }
              100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
            }
          `}</style>
        </div>
      )}

      {show10kCelebration && (
        <Celebration10k
          onClose={() => {
            setShow10kCelebration(false);
            isPausedRef.current = false;
            setIsPaused(false);
          }}
        />
      )}

      {showStoryIntro && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 7000,
            background: 'linear-gradient(180deg, #000510 0%, #0a1628 30%, #0d1f3c 60%, #061224 100%)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            overflow: 'hidden',
            cursor: 'pointer',
          }}
          onClick={handleSkipIntroStory}
        >
          {/* Twinkling stars background */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
            {Array.from({ length: 100 }).map((_, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: `${(i * 37) % 100}%`,
                  top: `${(i * 53) % 100}%`,
                  width: `${1 + (i % 3)}px`,
                  height: `${1 + (i % 3)}px`,
                  background: '#fff',
                  borderRadius: '50%',
                  animation: `twinkle ${1.5 + (i % 3) * 0.5}s ease-in-out infinite`,
                  animationDelay: `${(i % 10) * 0.2}s`,
                  opacity: 0.3 + (i % 5) * 0.15,
                }}
              />
            ))}
          </div>
          
          {/* Nebula glow effect */}
          <div
            style={{
              position: 'absolute',
              top: '20%',
              left: '10%',
              width: '300px',
              height: '300px',
              background: 'radial-gradient(circle, rgba(0, 100, 200, 0.15) 0%, transparent 70%)',
              filter: 'blur(40px)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '30%',
              right: '15%',
              width: '250px',
              height: '250px',
              background: 'radial-gradient(circle, rgba(100, 0, 150, 0.1) 0%, transparent 70%)',
              filter: 'blur(50px)',
              pointerEvents: 'none',
            }}
          />
          
          {/* Story text with typewriter effect */}
          <div
            style={{
              position: 'relative',
              zIndex: 1,
              maxWidth: '800px',
              padding: '40px',
              textAlign: 'center',
              opacity: storyFading ? 0 : 1,
              transition: 'opacity 1s ease-out',
            }}
          >
            <p
              style={{
                fontSize: '32px',
                fontFamily: "'Arial Black', 'Helvetica Neue', sans-serif",
                fontWeight: 'bold',
                color: '#00d4ff',
                textShadow: '0 0 20px rgba(0, 212, 255, 0.8), 0 0 40px rgba(0, 212, 255, 0.4), 0 0 60px rgba(0, 170, 255, 0.3)',
                lineHeight: 1.6,
                margin: 0,
                letterSpacing: '1px',
              }}
            >
              {storyText}
              <span
                style={{
                  display: 'inline-block',
                  width: '3px',
                  height: '32px',
                  background: '#00d4ff',
                  marginLeft: '2px',
                  animation: 'blink 0.7s step-end infinite',
                  verticalAlign: 'middle',
                  boxShadow: '0 0 10px rgba(0, 212, 255, 0.8)',
                }}
              />
            </p>
          </div>
          
          {/* Skip text - appears after 4 seconds */}
          {showIntroSkipText && (
            <div
              style={{
                position: 'fixed',
                bottom: '20px',
                right: '20px',
                color: '#00d4ff',
                fontSize: '18px',
                fontFamily: "'Arial Black', 'Helvetica Neue', sans-serif",
                fontWeight: 'bold',
                textShadow: '0 0 10px rgba(0, 212, 255, 0.8)',
                opacity: 0.8,
                pointerEvents: 'none',
                zIndex: 7100,
                letterSpacing: '1px',
              }}
            >
              Click to Skip
            </div>
          )}
          
          <style>{`
            @keyframes twinkle {
              0%, 100% { opacity: 0.3; transform: scale(1); }
              50% { opacity: 1; transform: scale(1.2); }
            }
            @keyframes blink {
              0%, 50% { opacity: 1; }
              51%, 100% { opacity: 0; }
            }
          `}</style>
        </div>
      )}

      {showExitStory && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 7500,
            background: 'linear-gradient(180deg, #000510 0%, #0a1628 30%, #0d1f3c 60%, #061224 100%)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            overflow: 'hidden',
            cursor: 'pointer',
          }}
          onClick={() => {
            setShowExitStory(false);
            setShowScoreSubmit(true);
          }}
        >
          {/* Twinkling stars background */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
            {Array.from({ length: 100 }).map((_, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: `${(i * 37) % 100}%`,
                  top: `${(i * 53) % 100}%`,
                  width: `${1 + (i % 3)}px`,
                  height: `${1 + (i % 3)}px`,
                  background: '#fff',
                  borderRadius: '50%',
                  animation: `twinkle ${1.5 + (i % 3) * 0.5}s ease-in-out infinite`,
                  animationDelay: `${(i % 10) * 0.2}s`,
                  opacity: 0.3 + (i % 5) * 0.15,
                }}
              />
            ))}
          </div>
          
          {/* Story text with typewriter effect */}
          <div
            style={{
              position: 'relative',
              zIndex: 1,
              maxWidth: '800px',
              padding: '40px',
              textAlign: 'center',
              opacity: exitStoryFading ? 0 : 1,
              transition: 'opacity 1s ease-out',
            }}
          >
            <p
              style={{
                fontSize: '32px',
                fontFamily: "'Arial Black', 'Helvetica Neue', sans-serif",
                fontWeight: 'bold',
                color: '#00d4ff',
                textShadow: '0 0 20px rgba(0, 212, 255, 0.8), 0 0 40px rgba(0, 212, 255, 0.4), 0 0 60px rgba(0, 170, 255, 0.3)',
                lineHeight: 1.6,
                margin: 0,
                letterSpacing: '1px',
              }}
            >
              {exitStoryText}
              <span
                style={{
                  display: 'inline-block',
                  width: '3px',
                  height: '32px',
                  background: '#00d4ff',
                  marginLeft: '2px',
                  animation: 'blink 0.7s step-end infinite',
                  verticalAlign: 'middle',
                  boxShadow: '0 0 10px rgba(0, 212, 255, 0.8)',
                }}
              />
            </p>
          </div>
          
          {/* Skip text for exit story - synced style and location */}
          <div
            style={{
              position: 'fixed',
              bottom: '20px',
              right: '20px',
              color: '#00d4ff',
              fontSize: '18px',
              fontFamily: "'Arial Black', 'Helvetica Neue', sans-serif",
              fontWeight: 'bold',
              textShadow: '0 0 10px rgba(0, 212, 255, 0.8)',
              opacity: 0.8,
              pointerEvents: 'none',
              zIndex: 7600,
              letterSpacing: '1px',
            }}
          >
            Click to Skip
          </div>
        </div>
      )}

      {showMaxPowerVideo && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 6000,
            background: '#000',
            overflow: 'hidden',
          }}
        >
          <video
            ref={maxPowerVideoRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
            autoPlay
            muted
            playsInline
            onEnded={handleMaxPowerVideoEnd}
          >
            <source src={maxPowerCount === 2 ? "/videos/SecondMaxPower.mp4" : (maxPowerCount === 3 ? "/videos/FinalMaxPower2.mp4" : "/videos/MaxPower6.mp4")} type="video/mp4" />
          </video>
        </div>
      )}

      {showMeteorImpactVideo && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 4999,
            background: '#000',
            cursor: 'pointer',
            overflow: 'hidden',
          }}
          onClick={handleMeteorImpactVideoSkip}
        >
          <video
            ref={meteorImpactVideoRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
            autoPlay
            muted
            playsInline
            onEnded={handleMeteorImpactVideoEnd}
          >
            <source src="/videos/MeteorImpactTruck.mp4" type="video/mp4" />
          </video>
          {showMeteorSkipText && (
            <div
              style={{
                position: 'fixed',
                bottom: '20px',
                left: '50%',
                transform: 'translateX(-50%)',
                color: '#fff',
                fontSize: '14px',
                textAlign: 'center',
                pointerEvents: 'none',
                zIndex: 5000,
              }}
            >
              Click to skip
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
