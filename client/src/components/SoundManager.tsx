import { useEffect, useRef } from 'react';
import { useAudio } from '@/lib/stores/useAudio';

export function SoundManager() {
  const { setHitSound, setSuccessSound, setBackgroundMusic, setMagnetHumSound, setEMPExplosionSound, setTruckExplosionSound } = useAudio();
  
  // Use refs to persist audio elements across re-renders
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const audioUnlockedRef = useRef(false);
  const listenersAttachedRef = useRef(false);
  const playingEventAttachedRef = useRef(false);

  // Initialize audio elements once
  useEffect(() => {
    // Only create audio elements once
    if (!bgMusicRef.current) {
      const hitAudio = new Audio('/sounds/hit.mp3');
      const successAudio = new Audio('/sounds/success.mp3');
      const bgMusic = new Audio('/sounds/background.mp3');
      const magnetHumAudio = new Audio('/sounds/newmagneteffect.mp3');
      const empExplosionAudio = new Audio('/sounds/EMPexplosionBest.mp3');
      const truckExplosionAudio = new Audio('/sounds/TruckExplosion.mp3');

      hitAudio.preload = 'auto';
      successAudio.preload = 'auto';
      bgMusic.preload = 'auto';
      magnetHumAudio.preload = 'auto';
      empExplosionAudio.preload = 'auto';
      truckExplosionAudio.preload = 'auto';
      bgMusic.loop = true;
      bgMusic.volume = 0.45;
      magnetHumAudio.volume = 0.32;
      empExplosionAudio.volume = 0.8;

      // Critical for iOS: set playsInline attribute
      bgMusic.setAttribute('playsinline', '');
      bgMusic.setAttribute('webkit-playsinline', '');
      hitAudio.setAttribute('playsinline', '');
      successAudio.setAttribute('playsinline', '');
      magnetHumAudio.setAttribute('playsinline', '');
      empExplosionAudio.setAttribute('playsinline', '');
      truckExplosionAudio.setAttribute('playsinline', '');

      // Store in ref so it persists
      bgMusicRef.current = bgMusic;

      setHitSound(hitAudio);
      setSuccessSound(successAudio);
      setBackgroundMusic(bgMusic);
      setMagnetHumSound(magnetHumAudio);
      setEMPExplosionSound(empExplosionAudio);
      setTruckExplosionSound(truckExplosionAudio);
    }
  }, [setHitSound, setSuccessSound, setBackgroundMusic, setMagnetHumSound, setEMPExplosionSound, setTruckExplosionSound]);

  // Separate effect for audio unlock - uses the persisted bgMusicRef
  useEffect(() => {
    if (listenersAttachedRef.current) return;
    listenersAttachedRef.current = true;

    // Use 'playing' event as the definitive signal that audio is actually playing
    const handlePlayingEvent = () => {
      if (!audioUnlockedRef.current) {
        console.log("Background music 'playing' event fired - audio confirmed playing");
        audioUnlockedRef.current = true;
        removeInteractionListeners();
      }
    };

    const attachPlayingListener = () => {
      const bgMusic = bgMusicRef.current;
      if (bgMusic && !playingEventAttachedRef.current) {
        bgMusic.addEventListener('playing', handlePlayingEvent);
        playingEventAttachedRef.current = true;
      }
    };

    const handleUnlock = () => {
      const bgMusic = bgMusicRef.current;
      if (!bgMusic) return;
      
      // If already unlocked and playing, do nothing
      if (audioUnlockedRef.current && !bgMusic.paused) return;

      const currentMuted = useAudio.getState().isMuted;
      
      // If muted, don't try to play - but keep listeners for future attempts
      if (currentMuted) {
        console.log("Audio unlock: muted state, keeping listeners for when unmuted");
        return;
      }

      // Attach playing event listener if not already attached
      attachPlayingListener();

      // Try to play the music - the 'playing' event will confirm success
      bgMusic.play().then(() => {
        console.log("Background music play() promise resolved, waiting for 'playing' event");
      }).catch(error => {
        console.log("Background music play prevented, will retry on next interaction:", error);
        // Keep listeners active to retry on next tap
      });
    };

    const removeInteractionListeners = () => {
      document.removeEventListener('pointerdown', handleUnlock, true);
      document.removeEventListener('mousedown', handleUnlock, true);
      document.removeEventListener('touchstart', handleUnlock, true);
      document.removeEventListener('touchend', handleUnlock, true);
      document.removeEventListener('keydown', handleUnlock, true);
    };

    // Attach listeners with capture for earliest possible handling
    // Use multiple event types for broadest compatibility
    document.addEventListener('pointerdown', handleUnlock, true);
    document.addEventListener('mousedown', handleUnlock, true);
    document.addEventListener('touchstart', handleUnlock, true);
    document.addEventListener('touchend', handleUnlock, true);
    document.addEventListener('keydown', handleUnlock, true);

    return () => {
      removeInteractionListeners();
      listenersAttachedRef.current = false;
      if (bgMusicRef.current && playingEventAttachedRef.current) {
        bgMusicRef.current.removeEventListener('playing', handlePlayingEvent);
        playingEventAttachedRef.current = false;
      }
    };
  }, []);

  // Subscribe to mute state changes - when unmuting, try to play if not already playing
  useEffect(() => {
    const unsubscribe = useAudio.subscribe((state, prevState) => {
      // Detect unmute transition
      if (prevState.isMuted && !state.isMuted) {
        const bgMusic = bgMusicRef.current;
        if (bgMusic && bgMusic.paused) {
          console.log("Detected unmute - attempting to play background music");
          bgMusic.play().catch(error => {
            console.log("Play on unmute failed:", error);
          });
        }
      }
    });
    
    return () => unsubscribe();
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (bgMusicRef.current) {
        bgMusicRef.current.pause();
      }
    };
  }, []);

  return null;
}
