import { create } from "zustand";

const getSavedMuteState = (): boolean => {
  try {
    const saved = localStorage.getItem('spaceTrashMuted');
    return saved === null ? false : saved === 'true';
  } catch {
    return false;
  }
};

interface AudioState {
  backgroundMusic: HTMLAudioElement | null;
  hitSound: HTMLAudioElement | null;
  successSound: HTMLAudioElement | null;
  magnetHumSound: HTMLAudioElement | null;
  empExplosionSound: HTMLAudioElement | null;
  truckExplosionSound: HTMLAudioElement | null;
  isMuted: boolean;
  activeHitSounds: HTMLAudioElement[];
  lastHitTime: number;
  magnetHumFadeControl: { 
    gainNode: GainNode; 
    audioContext: AudioContext; 
    oscillator: OscillatorNode;
    lfoOscillator: OscillatorNode;
    fmGain: GainNode;
    fadeOutInterval?: NodeJS.Timeout;
  } | null;
  
  // Setter functions
  setBackgroundMusic: (music: HTMLAudioElement) => void;
  setHitSound: (sound: HTMLAudioElement) => void;
  setSuccessSound: (sound: HTMLAudioElement) => void;
  setMagnetHumSound: (sound: HTMLAudioElement) => void;
  setEMPExplosionSound: (sound: HTMLAudioElement) => void;
  setTruckExplosionSound: (sound: HTMLAudioElement) => void;
  
  // Control functions
  toggleMute: () => void;
  pauseBackgroundMusic: () => void;
  resumeBackgroundMusic: () => void;
  playHit: () => void;
  playSuccess: () => void;
  playEMP: () => void;
  playDestruction: () => void;
  playMetalCrunch: () => void;
  playMagnetHum: () => void;
  stopMagnetHum: () => void;
}

export const useAudio = create<AudioState>((set, get) => ({
  backgroundMusic: null,
  hitSound: null,
  successSound: null,
  magnetHumSound: null,
  empExplosionSound: null,
  truckExplosionSound: null,
  isMuted: false,
  activeHitSounds: [],
  lastHitTime: 0,
  magnetHumFadeControl: null,
  
  setBackgroundMusic: (music) => set({ backgroundMusic: music }),
  setHitSound: (sound) => set({ hitSound: sound }),
  setSuccessSound: (sound) => set({ successSound: sound }),
  setMagnetHumSound: (sound) => set({ magnetHumSound: sound }),
  setEMPExplosionSound: (sound) => set({ empExplosionSound: sound }),
  setTruckExplosionSound: (sound) => set({ truckExplosionSound: sound }),
  
  toggleMute: () => {
    const state = get();
    const { isMuted, backgroundMusic, magnetHumFadeControl } = state;
    const newMutedState = !isMuted;
    
    // Save to localStorage
    try {
      localStorage.setItem('spaceTrashMuted', String(newMutedState));
    } catch (e) {
      console.log('Could not save mute state');
    }
    
    // Update the muted state
    set({ isMuted: newMutedState });
    
    // Handle background music mute/unmute
    if (backgroundMusic) {
      if (newMutedState) {
        backgroundMusic.pause();
      } else {
        backgroundMusic.play().catch(error => {
          console.log('Could not resume background music:', error);
        });
      }
    }
    
    // Handle magnet hum mute/unmute
    const { magnetHumSound } = get();
    if (magnetHumSound && !magnetHumSound.paused) {
      if (newMutedState) {
        magnetHumSound.volume = 0;
      } else {
        magnetHumSound.volume = 0.32;
      }
    }
    
    // Log the change
    console.log(`Sound ${newMutedState ? 'muted' : 'unmuted'}`);
  },
  
  pauseBackgroundMusic: () => {
    const { backgroundMusic } = get();
    if (backgroundMusic) {
      backgroundMusic.pause();
    }
  },
  
  resumeBackgroundMusic: () => {
    const { backgroundMusic, isMuted } = get();
    if (backgroundMusic && !isMuted) {
      backgroundMusic.play().catch(error => {
        console.log('Could not resume background music:', error);
      });
    }
  },
  
  playHit: () => {
    const state = get();
    const { hitSound, isMuted, lastHitTime, activeHitSounds } = state;
    
    if (hitSound) {
      // If sound is muted, don't play anything
      if (isMuted) {
        return;
      }
      
      // Aggressive throttle to prevent audio crackling - only play every 150ms
      const now = Date.now();
      if (now - lastHitTime < 150) {
        return;
      }
      
      // Limit concurrent hit sounds to 3 maximum to prevent audio stack buildup
      if (activeHitSounds.length >= 3) {
        return;
      }
      
      set({ lastHitTime: now });
      
      // Clone the sound to allow overlapping playback
      const soundClone = hitSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = 0.108;
      
      // Track active sounds and clean up when done
      const newActiveSounds = [...activeHitSounds, soundClone];
      set({ activeHitSounds: newActiveSounds });
      
      soundClone.onended = () => {
        const filtered = newActiveSounds.filter(s => s !== soundClone);
        set({ activeHitSounds: filtered });
      };
      
      soundClone.play().catch(error => {
        console.log("Hit sound play prevented:", error);
        const filtered = newActiveSounds.filter(s => s !== soundClone);
        set({ activeHitSounds: filtered });
      });
    }
  },
  
  playSuccess: () => {
    const { successSound, isMuted } = get();
    if (successSound) {
      // If sound is muted, don't play anything
      if (isMuted) {
        console.log("Success sound skipped (muted)");
        return;
      }
      
      successSound.currentTime = 0;
      successSound.play().catch(error => {
        console.log("Success sound play prevented:", error);
      });
    }
  },
  
  playEMP: () => {
    const { empExplosionSound, isMuted } = get();
    if (isMuted) {
      console.log("EMP sound skipped (muted)");
      return;
    }
    
    if (empExplosionSound) {
      // Clone the sound to allow overlapping playback
      const soundClone = empExplosionSound.cloneNode() as HTMLAudioElement;
      soundClone.currentTime = 0;
      soundClone.volume = 0.576;
      
      soundClone.play().catch(error => {
        console.log("EMP explosion sound play prevented:", error);
      });
    }
  },

  playDestruction: () => {
    const { truckExplosionSound, isMuted } = get();
    if (isMuted) {
      console.log("Truck explosion sound skipped (muted)");
      return;
    }
    
    if (truckExplosionSound) {
      // Clone the sound to allow overlapping playback
      const soundClone = truckExplosionSound.cloneNode() as HTMLAudioElement;
      soundClone.currentTime = 0;
      soundClone.volume = 1.0;
      
      soundClone.play().catch(error => {
        console.log("Truck explosion sound play prevented:", error);
      });
      
      // Add fade-out at the end of the sound (0.8 seconds before it ends)
      const fadeOutDuration = 0.8; // seconds
      const fadeOutStartDelay = () => {
        // Start fade-out 0.8 seconds before the sound ends
        const timeoutDelay = Math.max(0, (soundClone.duration - fadeOutDuration) * 1000);
        setTimeout(() => {
          const fadeOutStart = Date.now();
          const fadeOutInterval = setInterval(() => {
            const elapsed = Date.now() - fadeOutStart;
            if (elapsed >= fadeOutDuration * 1000) {
              soundClone.volume = 0;
              clearInterval(fadeOutInterval);
              soundClone.pause();
            } else {
              soundClone.volume = 1.0 * (1 - elapsed / (fadeOutDuration * 1000));
            }
          }, 16);
        }, timeoutDelay);
      };
      
      // If duration is available immediately, start fade-out timer
      if (soundClone.duration && soundClone.duration > 0) {
        fadeOutStartDelay();
      } else {
        // Wait for duration to be available
        const handleCanPlay = () => {
          if (soundClone.duration && soundClone.duration > 0) {
            fadeOutStartDelay();
            soundClone.removeEventListener('canplaythrough', handleCanPlay);
          }
        };
        soundClone.addEventListener('canplaythrough', handleCanPlay);
      }
    }
  },

  playMetalCrunch: () => {
    const { isMuted } = get();
    if (isMuted) {
      console.log("Metal crunch sound skipped (muted)");
      return;
    }
    
    // Create Web Audio API context for metal crunch sound
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Create high-pitched metallic noise
      const bufferSize = audioContext.sampleRate * 0.5; // 0.5 seconds
      const metalBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
      const metalData = metalBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        metalData[i] = Math.random() * 2 - 1;
      }
      
      // Create metal source
      const metalSource = audioContext.createBufferSource();
      metalSource.buffer = metalBuffer;
      
      // Create high-frequency burst
      const highOsc = audioContext.createOscillator();
      highOsc.type = 'square';
      highOsc.frequency.setValueAtTime(800, audioContext.currentTime);
      highOsc.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.4);
      
      // Create gain nodes
      const metalGain = audioContext.createGain();
      metalGain.gain.setValueAtTime(0.4, audioContext.currentTime);
      metalGain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      const highGain = audioContext.createGain();
      highGain.gain.setValueAtTime(0.3, audioContext.currentTime);
      highGain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
      
      const masterGain = audioContext.createGain();
      masterGain.gain.setValueAtTime(0.5, audioContext.currentTime);
      
      // Connect nodes
      metalSource.connect(metalGain);
      highOsc.connect(highGain);
      
      metalGain.connect(masterGain);
      highGain.connect(masterGain);
      
      masterGain.connect(audioContext.destination);
      
      // Start sounds
      metalSource.start(audioContext.currentTime);
      metalSource.stop(audioContext.currentTime + 0.5);
      
      highOsc.start(audioContext.currentTime);
      highOsc.stop(audioContext.currentTime + 0.4);
      
    } catch (error) {
      console.log("Metal crunch sound generation failed:", error);
    }
  },

  playMagnetHum: () => {
    const { magnetHumSound, isMuted } = get();
    
    if (isMuted) {
      console.log("Magnet hum skipped (muted)");
      return;
    }
    
    if (!magnetHumSound) return;
    
    try {
      // Check if sound is already playing - if so, keep it playing
      if (!magnetHumSound.paused) {
        console.log("Magnet hum already playing, continuing");
        return;
      }
      
      // Reset and prepare audio for looping
      magnetHumSound.currentTime = 0;
      magnetHumSound.loop = true;
      magnetHumSound.volume = 0;
      
      // Start playing
      magnetHumSound.play().catch(error => {
        console.log("Magnet hum play prevented:", error);
      });
      
      // Fade in over 0.5s
      const fadeInStart = Date.now();
      const fadeInDuration = 500;
      const fadeInInterval = setInterval(() => {
        const elapsed = Date.now() - fadeInStart;
        if (elapsed >= fadeInDuration) {
          magnetHumSound.volume = 0.32;
          clearInterval(fadeInInterval);
        } else {
          magnetHumSound.volume = (elapsed / fadeInDuration) * 0.32;
        }
      }, 16);
      
    } catch (error) {
      console.log("Magnet hum playback failed:", error);
    }
  },

  stopMagnetHum: () => {
    const { magnetHumSound } = get();
    
    if (!magnetHumSound) return;
    
    try {
      // Fade out over 0.8s
      const fadeOutStart = Date.now();
      const fadeOutDuration = 800;
      const currentVolume = magnetHumSound.volume;
      
      const fadeOutInterval = setInterval(() => {
        const elapsed = Date.now() - fadeOutStart;
        if (elapsed >= fadeOutDuration) {
          magnetHumSound.pause();
          magnetHumSound.currentTime = 0;
          magnetHumSound.volume = 0.32;
          magnetHumSound.loop = false;
          clearInterval(fadeOutInterval);
        } else {
          magnetHumSound.volume = currentVolume * (1 - elapsed / fadeOutDuration);
        }
      }, 16);
      
    } catch (error) {
      console.log("Magnet hum stop failed:", error);
    }
  }
}));
