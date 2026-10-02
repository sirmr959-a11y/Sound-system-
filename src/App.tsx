import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  Mic,
  Scissors,
  Download,
  Layers,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Check,
  FolderOpen,
  WifiOff,
  Wifi
} from 'lucide-react';

interface CompingTake {
  id: string;
  name: string;
  rating: number;
  selected: boolean;
  notes: string;
}

interface Track {
  id: string;
  name: string;
  category: 'Vocals' | 'Guitars' | 'Bass' | 'Drums';
  color: string;
  goldAccent: string;
  waveColor: string;
  bgWaveColor: string;
  muted: boolean;
  solo: boolean;
  volume: number; // 0 to 100
  pan: number; // -50 to +50
  takesExpanded: boolean;
  takes: CompingTake[];
  seed: number;
}

interface Project {
  id: string;
  name: string;
  bpm: number;
  key: string;
  duration: number; // seconds
}

const PROJECTS: Project[] = [
  { id: '1', name: 'Golden Sunset (Hit Single)', bpm: 120, key: 'G Maj', duration: 180 },
  { id: '2', name: 'Cyberpunk Drive', bpm: 140, key: 'D Min', duration: 180 },
  { id: '3', name: 'Solaris Lo-Fi', bpm: 88, key: 'Bb Maj', duration: 180 },
];

const INITIAL_TRACKS: Track[] = [
  {
    id: 'vocals',
    name: 'Lead Vocals',
    category: 'Vocals',
    color: '#DB2777', // rich pink
    goldAccent: '#D4AF37',
    waveColor: 'rgba(219, 39, 119, 0.95)',
    bgWaveColor: 'rgba(212, 175, 55, 0.15)',
    muted: false,
    solo: false,
    volume: 85,
    pan: 0,
    takesExpanded: false,
    seed: 11,
    takes: [
      { id: 't1', name: 'Take 1 (Main Hook)', rating: 5, selected: true, notes: 'Crisp pitch, clear highs' },
      { id: 't2', name: 'Take 2 (Breathier)', rating: 4, selected: false, notes: 'Soft emotive tone' },
      { id: 't3', name: 'Take 3 (Ad-libs)', rating: 3, selected: false, notes: 'High falsetto runs' },
    ],
  },
  {
    id: 'guitars',
    name: 'Guitars',
    category: 'Guitars',
    color: '#2563EB', // vibrant blue
    goldAccent: '#D4AF37',
    waveColor: 'rgba(37, 99, 235, 0.95)',
    bgWaveColor: 'rgba(212, 175, 55, 0.15)',
    muted: false,
    solo: false,
    volume: 78,
    pan: -15,
    takesExpanded: false,
    seed: 42,
    takes: [
      { id: 'gt1', name: 'Take 1 (Stereo Chords)', rating: 5, selected: true, notes: 'Warm chorus modulation' },
      { id: 'gt2', name: 'Take 2 (Lead Melody)', rating: 4, selected: false, notes: 'Clean arpeggios' },
    ],
  },
  {
    id: 'bass',
    name: 'Bass Line',
    category: 'Bass',
    color: '#7C3AED', // deep purple
    goldAccent: '#D4AF37',
    waveColor: 'rgba(124, 58, 237, 0.95)',
    bgWaveColor: 'rgba(212, 175, 55, 0.15)',
    muted: false,
    solo: false,
    volume: 82,
    pan: 0,
    takesExpanded: false,
    seed: 77,
    takes: [
      { id: 'bt1', name: 'Take 1 (Analog Moog)', rating: 5, selected: true, notes: 'Tight low-end punch' },
      { id: 'bt2', name: 'Take 2 (Distorted 808)', rating: 4, selected: false, notes: 'Heavy saturation' },
    ],
  },
  {
    id: 'drums',
    name: 'Drums',
    category: 'Drums',
    color: '#059669', // emerald green
    goldAccent: '#D4AF37',
    waveColor: 'rgba(5, 150, 105, 0.95)',
    bgWaveColor: 'rgba(212, 175, 55, 0.15)',
    muted: false,
    solo: false,
    volume: 90,
    pan: 10,
    takesExpanded: false,
    seed: 99,
    takes: [
      { id: 'dt1', name: 'Take 1 (Acoustic Kit)', rating: 5, selected: true, notes: 'Dynamic room mics' },
      { id: 'dt2', name: 'Take 2 (Trap Electronic)', rating: 4, selected: false, notes: 'Fast rolling hi-hats' },
    ],
  },
];

// GOLDEN "SOUND SYSTEM" PIANO EMBLEM LOGO COMPONENT
function SoundSystemPianoEmblem() {
  return (
    <div className="flex items-center space-x-3 select-none">
      <div className="relative flex items-center justify-center">
        {/* Emblem SVG with layered gold gradients & piano keys */}
        <svg
          className="w-10 h-10 drop-shadow-[0_2px_8px_rgba(212,175,55,0.45)] transition-transform hover:scale-105"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="goldEmblemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF4B8" />
              <stop offset="35%" stopColor="#D4AF37" />
              <stop offset="70%" stopColor="#996515" />
              <stop offset="100%" stopColor="#E5C158" />
            </linearGradient>
            <linearGradient id="goldInnerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D4AF37" />
              <stop offset="50%" stopColor="#B8860B" />
              <stop offset="100%" stopColor="#78520A" />
            </linearGradient>
            <linearGradient id="whiteKeyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="75%" stopColor="#FFFBEB" />
              <stop offset="100%" stopColor="#F5D77F" />
            </linearGradient>
          </defs>

          {/* Outer Badge Shield with Golden Rim */}
          <rect x="2" y="2" width="44" height="44" rx="10" fill="#FFFFFF" stroke="url(#goldEmblemGrad)" strokeWidth="2.5" />
          <rect x="4.5" y="4.5" width="39" height="39" rx="8" fill="#0F0F12" />

          {/* Sound wave arcs above piano keys */}
          <path d="M12 12 Q24 7 36 12" stroke="url(#goldEmblemGrad)" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M16 9.5 Q24 6 32 9.5" stroke="url(#goldEmblemGrad)" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.75" />

          {/* Piano Keyboard Body */}
          <rect x="9.5" y="15.5" width="29" height="23" rx="2" fill="url(#whiteKeyGrad)" stroke="url(#goldInnerGrad)" strokeWidth="1.2" />

          {/* White key divider lines */}
          <line x1="14.3" y1="15.5" x2="14.3" y2="38.5" stroke="#B8860B" strokeWidth="0.8" />
          <line x1="19.1" y1="15.5" x2="19.1" y2="38.5" stroke="#B8860B" strokeWidth="0.8" />
          <line x1="24.0" y1="15.5" x2="24.0" y2="38.5" stroke="#B8860B" strokeWidth="0.8" />
          <line x1="28.8" y1="15.5" x2="28.8" y2="38.5" stroke="#B8860B" strokeWidth="0.8" />
          <line x1="33.6" y1="15.5" x2="33.6" y2="38.5" stroke="#B8860B" strokeWidth="0.8" />

          {/* Black Keys with Golden Trim */}
          <rect x="12.8" y="15.5" width="3.0" height="13.5" rx="0.8" fill="#18181B" stroke="url(#goldEmblemGrad)" strokeWidth="0.6" />
          <rect x="17.6" y="15.5" width="3.0" height="13.5" rx="0.8" fill="#18181B" stroke="url(#goldEmblemGrad)" strokeWidth="0.6" />
          <rect x="27.3" y="15.5" width="3.0" height="13.5" rx="0.8" fill="#18181B" stroke="url(#goldEmblemGrad)" strokeWidth="0.6" />
          <rect x="32.1" y="15.5" width="3.0" height="13.5" rx="0.8" fill="#18181B" stroke="url(#goldEmblemGrad)" strokeWidth="0.6" />

          {/* Golden base bar */}
          <rect x="9.5" y="38.5" width="29" height="2.5" rx="1" fill="url(#goldEmblemGrad)" />
        </svg>
      </div>

      <div className="flex flex-col justify-center">
        {/* Main Branding Title */}
        <div className="flex items-center space-x-1.5">
          <span className="text-base font-black tracking-tight text-[#111827] leading-none">
            Sound Studio
          </span>
          <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#D4AF37]/15 text-[#B8860B] font-black border border-[#D4AF37]/50 shadow-2xs">
            PRO
          </span>
        </div>

        {/* Golden "SOUND SYSTEM" Emblem Subtitle */}
        <div className="flex items-center space-x-1 pt-0.5">
          <span className="text-[9px] tracking-[0.18em] uppercase font-mono font-black text-[#D4AF37] drop-shadow-2xs">
            SOUND SYSTEM
          </span>
          <span className="w-1 h-1 rounded-full bg-[#D4AF37]" />
          <span className="text-[9px] tracking-wider uppercase font-semibold text-gray-500">
            PIANO EMBLEM
          </span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [currentProject, setCurrentProject] = useState<Project>(PROJECTS[0]);
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [masterVolume, setMasterVolume] = useState<number>(85);
  const [isLooping, setIsLooping] = useState<boolean>(true);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);

  // Live VU level meters state for tracks (0 to 100)
  const [vuLevels, setVuLevels] = useState<{ [key: string]: number }>({
    vocals: 0,
    guitars: 0,
    bass: 0,
    drums: 0,
    master: 0,
  });

  // Network offline state for PWA functionality
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' && 'onLine' in navigator ? navigator.onLine : true
  );

  // Modals
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [showSplitStemsModal, setShowSplitStemsModal] = useState<boolean>(false);
  const [splitProgress, setSplitProgress] = useState<number>(0);
  const [isSplitting, setIsSplitting] = useState<boolean>(false);

  // Canvas refs
  const timelineCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const timelineContainerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingPlayhead = useRef<boolean>(false);

  // Web Audio Context for realistic synth playback
  const audioCtxRef = useRef<AudioContext | null>(null);
  const synthTimerRef = useRef<number | null>(null);

  // Total duration in seconds (3 minutes)
  const DURATION = currentProject.duration;

  // Listen to network status for offline badge
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Format seconds to MM:SS.ms
  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    const ms = Math.floor((time % 1) * 10);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms}`;
  };

  // Convert time to Musical Bar.Beat (4/4 time signature)
  const getMusicalPosition = (time: number, bpm: number) => {
    const beatsPerSec = bpm / 60;
    const totalBeats = time * beatsPerSec;
    const bar = Math.floor(totalBeats / 4) + 1;
    const beat = Math.floor(totalBeats % 4) + 1;
    return `BAR ${bar.toString().padStart(2, '0')}.${beat}`;
  };

  // Web Audio Synthesis Loop for realistic DAW audio feedback
  const playDAWBeep = useCallback((freq: number, type: OscillatorType, duration: number, gainVal: number) => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainVal * (masterVolume / 100), ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // AudioContext fallback
    }
  }, [masterVolume]);

  // Audio heartbeat & VU meters when playing
  useEffect(() => {
    if (!isPlaying) {
      if (synthTimerRef.current) {
        clearInterval(synthTimerRef.current);
        synthTimerRef.current = null;
      }
      setVuLevels({ vocals: 0, guitars: 0, bass: 0, drums: 0, master: 0 });
      return;
    }

    const beatInterval = (60 / currentProject.bpm) * 1000;
    let step = 0;

    synthTimerRef.current = window.setInterval(() => {
      const anySolo = tracks.some((t) => t.solo);
      const isAudible = (trackId: string) => {
        const trk = tracks.find((t) => t.id === trackId);
        if (!trk) return false;
        if (trk.muted) return false;
        if (anySolo && !trk.solo) return false;
        return trk.volume > 0;
      };

      const newLevels = { vocals: 8, guitars: 8, bass: 8, drums: 8, master: 12 };

      // Drum kicks & hihats
      if (isAudible('drums')) {
        if (step % 2 === 0) {
          playDAWBeep(65, 'sine', 0.12, 0.35); // Kick
          newLevels.drums = 88;
        } else {
          playDAWBeep(320, 'triangle', 0.08, 0.2); // Snare
          newLevels.drums = 72;
        }
        playDAWBeep(1200, 'sine', 0.03, 0.08); // Hi-hat tick
      }

      // Bass Line notes (in G Major: G, D, E, C)
      if (isAudible('bass') && step % 2 === 0) {
        const gMajorBass = [49.0, 73.4, 41.2, 65.4];
        const note = gMajorBass[(step / 2) % gMajorBass.length];
        playDAWBeep(note, 'sawtooth', 0.22, 0.26);
        newLevels.bass = 82;
      }

      // Guitars chord pads
      if (isAudible('guitars') && step % 4 === 0) {
        playDAWBeep(196.0, 'triangle', 0.35, 0.18); // G
        playDAWBeep(246.9, 'sine', 0.35, 0.15); // B
        newLevels.guitars = 75;
      }

      // Vocals hook tone
      if (isAudible('vocals') && (step === 2 || step === 6)) {
        playDAWBeep(392.0, 'sine', 0.18, 0.22);
        newLevels.vocals = 85;
      }

      newLevels.master = Math.min(95, Math.max(newLevels.drums, newLevels.bass, newLevels.vocals, newLevels.guitars) + 8);
      setVuLevels(newLevels);

      step = (step + 1) % 16;
    }, beatInterval / 2);

    return () => {
      if (synthTimerRef.current) {
        clearInterval(synthTimerRef.current);
      }
    };
  }, [isPlaying, currentProject.bpm, tracks, playDAWBeep]);

  // Main playback animation loop
  useEffect(() => {
    let animationFrameId: number;
    let lastTimestamp: number = performance.now();

    const loop = (timestamp: number) => {
      const delta = (timestamp - lastTimestamp) / 1000;
      lastTimestamp = timestamp;

      if (isPlaying && !isDraggingPlayhead.current) {
        setCurrentTime((prev) => {
          const next = prev + delta;
          if (next >= DURATION) {
            if (isLooping) {
              return 0;
            } else {
              setIsPlaying(false);
              return DURATION;
            }
          }
          return next;
        });
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, isLooping, DURATION]);

  // Recording vocal timer
  useEffect(() => {
    let recTimer: number;
    if (isRecording) {
      recTimer = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(recTimer);
  }, [isRecording]);

  // AI Stem splitting process
  const triggerStemSeparation = () => {
    setShowSplitStemsModal(true);
    setIsSplitting(true);
    setSplitProgress(0);

    const interval = setInterval(() => {
      setSplitProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSplitting(false);
          return 100;
        }
        return prev + 14;
      });
    }, 280);
  };

  // Keyboard space shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRecordToggle();
      } else if (e.key === '0') {
        e.preventDefault();
        setCurrentTime(0);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Track actions
  const toggleMute = (trackId: string) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, muted: !t.muted } : t))
    );
  };

  const toggleSolo = (trackId: string) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, solo: !t.solo } : t))
    );
  };

  const updateVolume = (trackId: string, val: number) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, volume: val } : t))
    );
  };

  const updatePan = (trackId: string, val: number) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, pan: val } : t))
    );
  };

  const toggleTakes = (trackId: string) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, takesExpanded: !t.takesExpanded } : t))
    );
  };

  const selectTake = (trackId: string, takeId: string) => {
    setTracks((prev) =>
      prev.map((t) => {
        if (t.id !== trackId) return t;
        return {
          ...t,
          takes: t.takes.map((tk) => ({
            ...tk,
            selected: tk.id === takeId,
          })),
        };
      })
    );
  };

  const handleRecordToggle = () => {
    if (!isRecording) {
      setIsRecording(true);
      setRecordingSeconds(0);
      setIsPlaying(true);
    } else {
      setIsRecording(false);
      setTracks((prev) =>
        prev.map((t) => {
          if (t.id === 'vocals') {
            const takeNum = t.takes.length + 1;
            const newTake: CompingTake = {
              id: `t${Date.now()}`,
              name: `Take ${takeNum} (Live Mic)`,
              rating: 5,
              selected: true,
              notes: `Recorded at ${formatTime(currentTime)} (${recordingSeconds}s)`,
            };
            return {
              ...t,
              takes: [newTake, ...t.takes.map((tk) => ({ ...tk, selected: false }))],
              takesExpanded: true,
            };
          }
          return t;
        })
      );
    }
  };

  // Draw Waveforms & Grid on Canvas with GOLD HIGHLIGHTS & MOVING GOLD PLAYHEAD BAR (#D4AF37)
  useEffect(() => {
    const canvas = timelineCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    // Clean white canvas background (#FFFFFF)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Subtle light gray grid lines (#E5E7EB) with golden measure emphasis
    const totalBars = Math.ceil((DURATION * (currentProject.bpm / 60)) / 4);
    const pxPerSecond = width / DURATION;

    ctx.lineWidth = 1;
    for (let bar = 0; bar <= totalBars; bar++) {
      const timeAtBar = (bar * 4 * 60) / currentProject.bpm;
      const x = timeAtBar * pxPerSecond;
      if (x > width) break;

      ctx.strokeStyle = bar % 4 === 0 ? 'rgba(212, 175, 55, 0.4)' : 'rgba(229, 231, 235, 0.85)';
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Height per track
    const trackHeight = height / tracks.length;

    // Draw track waveforms with gold simulated peak highlights
    tracks.forEach((track, idx) => {
      const yOffset = idx * trackHeight;
      const isSoloActive = tracks.some((t) => t.solo);
      const isMuted = track.muted || (isSoloActive && !track.solo);

      // Track lane separator (#E5E7EB)
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, yOffset);
      ctx.lineTo(width, yOffset);
      ctx.stroke();

      // Track region block background
      ctx.fillStyle = isMuted ? 'rgba(243, 244, 246, 0.65)' : 'rgba(255, 255, 255, 0.95)';
      ctx.fillRect(6, yOffset + 4, width - 12, trackHeight - 8);

      // Subtle gold-rimmed track border
      ctx.strokeStyle = isMuted ? '#E5E7EB' : 'rgba(212, 175, 55, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(6, yOffset + 4, width - 12, trackHeight - 8);

      // Waveform rendering
      const centerY = yOffset + trackHeight / 2;
      const maxAmplitude = (trackHeight / 2) * 0.80 * (track.volume / 100);

      const numBars = Math.floor(width / 3.5);
      const barWidth = 2.2;

      for (let i = 0; i < numBars; i++) {
        const x = i * 3.5 + 8;
        const freqVal = Math.sin(i * 0.16 + track.seed) * Math.cos(i * 0.05 + track.seed * 2.2);
        const dynamicH = Math.max(3, Math.abs(freqVal) * maxAmplitude * (0.35 + 0.65 * Math.sin(i * 0.05)));

        const isSilentGap = (i > 48 && i < 56) || (i > 135 && i < 144 && track.id === 'vocals');
        if (isSilentGap) continue;

        // Waveform bars with golden peak highlights
        if (isMuted) {
          ctx.fillStyle = 'rgba(156, 163, 175, 0.4)';
        } else if (dynamicH > maxAmplitude * 0.6) {
          ctx.fillStyle = '#D4AF37'; // Peak gold highlight
        } else {
          ctx.fillStyle = track.waveColor;
        }

        ctx.fillRect(x, centerY - dynamicH, barWidth, dynamicH * 2);
      }

      // Track Region label badge with gold trim
      ctx.fillStyle = isMuted ? '#9CA3AF' : track.color;
      ctx.fillRect(14, yOffset + 9, 4, 16);

      ctx.fillStyle = isMuted ? '#6B7280' : '#111827';
      ctx.font = '700 12px system-ui, sans-serif';
      const activeTake = track.takes.find((t) => t.selected)?.name || 'Take 1';
      ctx.fillText(`${track.name} • ${activeTake}`, 24, yOffset + 21);

      // Gold badge for stem classification
      ctx.fillStyle = '#D4AF37';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(track.category.toUpperCase(), width - 75, yOffset + 18);
    });

    // DRAW MOVING GOLD PLAYHEAD BAR (#D4AF37)
    const playheadX = (currentTime / DURATION) * width;

    // Glowing vertical gold playhead flare
    const glowGradient = ctx.createLinearGradient(playheadX - 10, 0, playheadX + 10, 0);
    glowGradient.addColorStop(0, 'rgba(212, 175, 55, 0)');
    glowGradient.addColorStop(0.5, 'rgba(212, 175, 55, 0.45)');
    glowGradient.addColorStop(1, 'rgba(212, 175, 55, 0)');
    ctx.fillStyle = glowGradient;
    ctx.fillRect(playheadX - 10, 0, 20, height);

    // Solid Gold Playhead Line (#D4AF37)
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(playheadX, 0);
    ctx.lineTo(playheadX, height);
    ctx.stroke();

    // Top Playhead Gold Marker Triangle (#D4AF37)
    ctx.fillStyle = '#D4AF37';
    ctx.beginPath();
    ctx.moveTo(playheadX - 7, 0);
    ctx.lineTo(playheadX + 7, 0);
    ctx.lineTo(playheadX, 12);
    ctx.closePath();
    ctx.fill();

  }, [tracks, currentTime, DURATION, currentProject.bpm]);

  // Timeline scrubber click / drag
  const handleTimelineInteraction = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = timelineContainerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    setCurrentTime(ratio * DURATION);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    isDraggingPlayhead.current = true;
    handleTimelineInteraction(e);

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!isDraggingPlayhead.current || !timelineContainerRef.current) return;
      const rect = timelineContainerRef.current.getBoundingClientRect();
      const moveX = moveEvent.clientX - rect.left;
      const ratio = Math.max(0, Math.min(1, moveX / rect.width));
      setCurrentTime(ratio * DURATION);
    };

    const handleMouseUp = () => {
      isDraggingPlayhead.current = false;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#FFFFFF] text-[#111827] overflow-hidden font-sans">
      {/* 1. HEADER BAR: Golden "SOUND SYSTEM" piano emblem logo, Title "Sound Studio", BPM (120), Key (G Maj), and "Export Stems" on Clean White Background (#FFFFFF) */}
      <header className="h-14 border-b border-[#E5E7EB] bg-[#FFFFFF] px-4 flex items-center justify-between shrink-0 select-none z-20 shadow-xs">
        {/* Left: Golden "SOUND SYSTEM" Piano Emblem Logo & Title "Sound Studio" */}
        <div className="flex items-center space-x-4">
          <SoundSystemPianoEmblem />

          <div className="h-4 w-px bg-[#E5E7EB]" />

          {/* Project Selector dropdown */}
          <div className="relative group">
            <button className="flex items-center space-x-2 px-3 py-1.5 rounded-md bg-[#F9FAFB] hover:bg-[#F3F4F6] border border-[#E5E7EB] hover:border-[#D4AF37] text-xs font-semibold text-gray-800 transition-colors shadow-2xs">
              <FolderOpen className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{currentProject.name}</span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
            </button>
            <div className="absolute top-full left-0 mt-1 w-52 bg-white border border-[#E5E7EB] rounded-lg shadow-xl py-1 hidden group-hover:block z-50">
              {PROJECTS.map((proj) => (
                <button
                  key={proj.id}
                  onClick={() => {
                    setCurrentProject(proj);
                    setCurrentTime(0);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-[#F3F4F6] ${
                    proj.id === currentProject.id ? 'text-[#B8860B] font-bold bg-[#FEF9C3]/50' : 'text-gray-700'
                  }`}
                >
                  <span>{proj.name}</span>
                  {proj.id === currentProject.id && <Check className="w-3.5 h-3.5 text-[#D4AF37]" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center: BPM (120) & Key (G Maj) Controls with Rich Gold Accents */}
        <div className="flex items-center space-x-3 bg-[#F9FAFB] px-3.5 py-1.5 rounded-lg border border-[#E5E7EB] shadow-2xs">
          <div className="flex items-center space-x-1.5">
            <span className="text-[11px] font-mono font-bold text-[#B8860B]">BPM</span>
            <div className="flex items-center space-x-1 bg-white px-2 py-0.5 rounded border border-[#E5E7EB] focus-within:border-[#D4AF37]">
              <input
                type="number"
                min="40"
                max="240"
                value={currentProject.bpm}
                onChange={(e) =>
                  setCurrentProject({ ...currentProject, bpm: Number(e.target.value) || 120 })
                }
                className="w-10 bg-transparent text-center font-mono text-xs font-black text-gray-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="h-3.5 w-px bg-[#E5E7EB]" />

          <div className="flex items-center space-x-1.5">
            <span className="text-[11px] font-mono font-bold text-[#B8860B]">KEY</span>
            <select
              value={currentProject.key}
              onChange={(e) => setCurrentProject({ ...currentProject, key: e.target.value })}
              className="bg-white px-2 py-0.5 rounded border border-[#E5E7EB] text-xs font-mono font-bold text-gray-900 focus:outline-none focus:border-[#D4AF37] cursor-pointer"
            >
              <option value="G Maj">G Maj</option>
              <option value="C Maj">C Maj</option>
              <option value="D Min">D Min</option>
              <option value="A Min">A Min</option>
              <option value="F Min">F Min</option>
              <option value="Bb Maj">Bb Maj</option>
            </select>
          </div>

          <div className="h-3.5 w-px bg-[#E5E7EB]" />

          <div className="flex items-center space-x-1">
            <span className="text-[11px] font-mono font-semibold text-gray-500">SIG</span>
            <span className="bg-white px-1.5 py-0.5 rounded border border-[#E5E7EB] text-xs font-mono font-bold text-gray-800">
              4/4
            </span>
          </div>
        </div>

        {/* Right: Offline PWA Status Badge & Gold Action Buttons */}
        <div className="flex items-center space-x-2.5">
          {/* OFFLINE STATUS BADGE */}
          {!isOnline ? (
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-[11px] font-bold shadow-2xs animate-pulse">
              <WifiOff className="w-3.5 h-3.5 text-amber-600" />
              <span>Offline Mode</span>
            </div>
          ) : (
            <div className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
              <Wifi className="w-3 h-3 text-emerald-600" />
              <span>PWA Ready</span>
            </div>
          )}

          <button
            onClick={triggerStemSeparation}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md bg-[#F9FAFB] hover:bg-[#F3F4F6] text-xs font-bold text-gray-800 border border-[#E5E7EB] hover:border-[#D4AF37] transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Split Stems</span>
          </button>

          <button
            onClick={() => setShowExportModal(true)}
            className="flex items-center space-x-1.5 px-4 py-1.5 rounded-md bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-xs font-black text-black shadow-md shadow-[#D4AF37]/35 transition-all transform active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Stems</span>
          </button>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE (LEFT CHANNEL RACK + MAIN TIMELINE) */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT CHANNEL RACK: Multitrack Workstation for Lead Vocals, Guitars, Bass Line, Drums with Level VU Meters */}
        <aside className="w-84 bg-[#FFFFFF] border-r border-[#E5E7EB] flex flex-col shrink-0 select-none z-10">
          {/* Channel Rack Header */}
          <div className="h-9 px-3 border-b border-[#E5E7EB] bg-[#F9FAFB] flex items-center justify-between text-[11px] font-black text-gray-700 uppercase tracking-wider">
            <div className="flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Channel Rack ({tracks.length})</span>
            </div>
            <div className="flex items-center space-x-3 text-[10px] text-gray-500 font-mono">
              <span>M / S</span>
              <span>VU METER</span>
            </div>
          </div>

          {/* Track Channels List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#E5E7EB]">
            {tracks.map((track) => (
              <div key={track.id} className="p-3 bg-[#FFFFFF] hover:bg-[#F9FAFB] transition-colors">
                {/* Track Row Top */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
                      style={{ backgroundColor: track.color }}
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-[#111827]">{track.name}</span>
                      <span className="text-[10px] text-gray-500 font-semibold">{track.category}</span>
                    </div>
                  </div>

                  {/* Illuminated Gold Mute & Solo Buttons */}
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => toggleMute(track.id)}
                      className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-black transition-all ${
                        track.muted
                          ? 'bg-rose-500 text-white shadow-xs shadow-rose-500/40 border border-rose-600'
                          : 'bg-[#F3F4F6] text-gray-700 hover:text-gray-900 border border-[#E5E7EB]'
                      }`}
                      title="Mute Track"
                    >
                      M
                    </button>
                    <button
                      onClick={() => toggleSolo(track.id)}
                      className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-black transition-all ${
                        track.solo
                          ? 'bg-[#D4AF37] text-black shadow-md shadow-[#D4AF37]/50 ring-2 ring-[#D4AF37]/30'
                          : 'bg-[#F3F4F6] text-gray-700 hover:text-gray-900 hover:border-[#D4AF37] border border-[#E5E7EB]'
                      }`}
                      title="Solo Track"
                    >
                      S
                    </button>
                  </div>
                </div>

                {/* Volume Fader, Pan & Live Stereo VU Level Meter */}
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2">
                    <Volume2 className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={track.volume}
                      onChange={(e) => updateVolume(track.id, Number(e.target.value))}
                      className="w-full h-1.5 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                    />
                    <span className="text-[10px] font-mono text-gray-800 w-8 text-right font-black">
                      {track.volume}%
                    </span>
                  </div>

                  {/* Panning & Live VU meter display */}
                  <div className="flex items-center justify-between text-[10px] text-gray-500 font-mono px-0.5">
                    <div className="flex items-center space-x-1.5">
                      <span className="font-bold text-[#B8860B]">PAN</span>
                      <span>L</span>
                      <input
                        type="range"
                        min="-50"
                        max="50"
                        value={track.pan}
                        onChange={(e) => updatePan(track.id, Number(e.target.value))}
                        className="w-14 h-1 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                      />
                      <span>R</span>
                    </div>

                    {/* Live Animated VU Level Meter Bar */}
                    <div className="flex items-center space-x-1 ml-2">
                      <div className="w-16 h-2 bg-[#E5E7EB] rounded-full overflow-hidden flex">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 via-[#D4AF37] to-amber-500 transition-all duration-75"
                          style={{
                            width: `${track.muted ? 0 : (vuLevels[track.id] || 0) * (track.volume / 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Comping Take Lanes Accordion Toggle */}
                <div className="mt-2.5 pt-2 border-t border-[#E5E7EB]">
                  <button
                    onClick={() => toggleTakes(track.id)}
                    className="w-full flex items-center justify-between text-[11px] text-gray-700 hover:text-[#B8860B] transition-colors"
                  >
                    <div className="flex items-center space-x-1">
                      {track.takesExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37]" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                      )}
                      <span className="font-bold">Take Comping ({track.takes.length})</span>
                    </div>
                    <span className="text-[10px] text-[#B8860B] font-mono font-black">Lanes</span>
                  </button>

                  {/* Expanded Take Lanes */}
                  {track.takesExpanded && (
                    <div className="mt-2 space-y-1.5 pl-2 border-l-2 border-[#D4AF37]">
                      {track.takes.map((take) => (
                        <div
                          key={take.id}
                          onClick={() => selectTake(track.id, take.id)}
                          className={`p-1.5 rounded-md cursor-pointer text-[11px] flex items-center justify-between transition-all ${
                            take.selected
                              ? 'bg-[#FEF9C3] border border-[#D4AF37] text-gray-900 font-bold shadow-2xs'
                              : 'bg-[#F9FAFB] hover:bg-[#F3F4F6] text-gray-700 border border-[#E5E7EB]'
                          }`}
                        >
                          <div className="flex flex-col truncate">
                            <span className="font-bold truncate">{take.name}</span>
                            <span className="text-[9px] text-gray-500 truncate">{take.notes}</span>
                          </div>
                          <div className="flex items-center space-x-1 shrink-0 ml-1">
                            <span className="text-[10px] text-[#D4AF37]">{'★'.repeat(take.rating)}</span>
                            {take.selected && <Check className="w-3 h-3 text-[#D4AF37] ml-1" />}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Master Output Meter strip with Gold Accent & VU meter */}
          <div className="p-3 bg-[#F9FAFB] border-t border-[#E5E7EB]">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-black text-gray-800">Master Output</span>
              <span className="font-mono text-[11px] text-[#B8860B] font-black">{masterVolume}%</span>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="range"
                min="0"
                max="100"
                value={masterVolume}
                onChange={(e) => setMasterVolume(Number(e.target.value))}
                className="w-full h-1.5 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
              />
            </div>
            {/* Master stereo peak meter */}
            <div className="w-full h-1.5 bg-[#E5E7EB] rounded-full mt-2 overflow-hidden flex">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-[#D4AF37] to-amber-500 transition-all duration-75"
                style={{ width: `${(vuLevels.master || 0) * (masterVolume / 100)}%` }}
              />
            </div>
          </div>
        </aside>

        {/* 3. TIMELINE VIEW: Time ruler, simulated colorful audio waveforms, and moving GOLD playhead bar (#D4AF37) */}
        <main className="flex-1 flex flex-col bg-[#FFFFFF] relative overflow-hidden">
          {/* TIME RULER (0:00 to 3:00) with Light Background and Subtle Borders */}
          <div
            className="h-9 border-b border-[#E5E7EB] bg-[#F9FAFB] flex items-center select-none relative cursor-pointer"
            onClick={handleTimelineInteraction}
          >
            {/* Generate time markings across ruler */}
            {Array.from({ length: 13 }).map((_, i) => {
              const seconds = i * 15;
              const percent = (seconds / DURATION) * 100;
              const mins = Math.floor(seconds / 60);
              const secs = seconds % 60;
              const label = `${mins}:${secs.toString().padStart(2, '0')}`;
              const barNum = Math.floor((seconds * (currentProject.bpm / 60)) / 4) + 1;

              return (
                <div
                  key={i}
                  className="absolute top-0 bottom-0 flex flex-col justify-between pointer-events-none transform -translate-x-1/2"
                  style={{ left: `${percent}%` }}
                >
                  <div className="text-[10px] font-mono text-gray-800 pt-0.5 font-bold">{label}</div>
                  <div className="text-[9px] font-mono text-gray-500 pb-0.5 font-medium">m.{barNum}</div>
                  <div className="w-px h-2 bg-gray-400 self-center" />
                </div>
              );
            })}

            {/* Time ruler GOLD playhead needle cap (#D4AF37) */}
            <div
              className="absolute top-0 bottom-0 w-3 -ml-1.5 bg-[#D4AF37] rounded-b shadow-md shadow-[#D4AF37]/50 flex items-center justify-center pointer-events-none z-30"
              style={{ left: `${(currentTime / DURATION) * 100}%` }}
            >
              <div className="w-1 h-3 bg-white rounded-full" />
            </div>
          </div>

          {/* CANVAS WORKSPACE (Track Waveforms + Synchronized GOLD Playhead on White Background) */}
          <div
            ref={timelineContainerRef}
            onMouseDown={handleMouseDown}
            className="flex-1 relative cursor-crosshair overflow-hidden bg-[#FFFFFF]"
          >
            <canvas ref={timelineCanvasRef} className="w-full h-full block" />

            {/* Live Playhead Gold Time Tooltip Float */}
            <div
              className="absolute top-2 -translate-x-1/2 bg-white/95 backdrop-blur-md border-2 border-[#D4AF37] px-2.5 py-0.5 rounded text-[11px] font-mono font-black text-[#B8860B] pointer-events-none shadow-md z-20"
              style={{ left: `${(currentTime / DURATION) * 100}%` }}
            >
              {formatTime(currentTime)}
            </div>

            {/* Recording Banner Overlay if active */}
            {isRecording && (
              <div className="absolute top-4 right-4 bg-rose-600 text-white px-3 py-1.5 rounded-lg flex items-center space-x-2 text-xs font-black shadow-lg shadow-rose-600/30 animate-pulse pointer-events-none z-30 border border-rose-400">
                <div className="w-2.5 h-2.5 rounded-full bg-white" />
                <span>RECORDING VOCALS ({recordingSeconds}s)</span>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* 4. BOTTOM TRANSPORT BAR: Time counter, Play/Pause animation button, Reset button, Split Stems, and Record Vocal controls */}
      <footer className="h-16 border-t border-[#E5E7EB] bg-[#FFFFFF] px-6 flex items-center justify-between shrink-0 select-none z-20 shadow-xs">
        {/* Left: Time and Bar Display */}
        <div className="flex items-center space-x-4">
          <div className="bg-[#F9FAFB] border border-[#E5E7EB] px-3.5 py-1.5 rounded-lg flex items-center space-x-3 shadow-2xs">
            <div className="flex flex-col">
              <span className="text-[9px] font-mono text-[#B8860B] font-black uppercase tracking-wider">TIME ELAPSED</span>
              <span className="text-base font-mono font-black text-gray-900 tracking-wider">
                {formatTime(currentTime)}
              </span>
            </div>
            <div className="h-6 w-px bg-[#E5E7EB]" />
            <div className="flex flex-col">
              <span className="text-[9px] font-mono text-gray-500 font-bold uppercase">DURATION</span>
              <span className="text-xs font-mono font-bold text-gray-700">
                {formatTime(DURATION)}
              </span>
            </div>
          </div>

          <div className="bg-[#F9FAFB] border border-[#E5E7EB] px-3 py-1.5 rounded-lg flex flex-col shadow-2xs">
            <span className="text-[9px] font-mono text-gray-500 font-bold uppercase">BAR POSITION</span>
            <span className="text-xs font-mono font-black text-[#B8860B]">
              {getMusicalPosition(currentTime, currentProject.bpm)}
            </span>
          </div>
        </div>

        {/* Center: Transport Controls (Reset, Animated Gold Play/Pause, Loop) */}
        <div className="flex items-center space-x-3">
          {/* Reset button with Gold Accent hover */}
          <button
            onClick={() => setCurrentTime(0)}
            className="w-10 h-10 rounded-lg bg-[#F9FAFB] hover:bg-[#F3F4F6] text-gray-700 hover:text-[#B8860B] hover:border-[#D4AF37] flex items-center justify-center border border-[#E5E7EB] transition-all transform active:scale-95 shadow-2xs"
            title="Reset to 0:00 (Key: 0)"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Play/Pause Animation Button with Gold Ring & Glow */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all transform active:scale-95 shadow-md ${
              isPlaying
                ? 'bg-[#D4AF37] hover:bg-[#E5C158] text-black shadow-lg shadow-[#D4AF37]/50 ring-4 ring-[#D4AF37]/35 animate-pulse'
                : 'bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black shadow-md shadow-[#D4AF37]/35 ring-2 ring-[#D4AF37]/45'
            }`}
            title="Play / Pause (Spacebar)"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          {/* Loop toggle with Gold Active State */}
          <button
            onClick={() => setIsLooping(!isLooping)}
            className={`px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 border transition-colors ${
              isLooping
                ? 'bg-[#FEF9C3] text-[#B8860B] border-[#D4AF37] shadow-xs'
                : 'bg-[#F9FAFB] text-gray-600 border-[#E5E7EB] hover:text-gray-900 hover:border-[#D4AF37]'
            }`}
          >
            <span>LOOP</span>
          </button>
        </div>

        {/* Right: Studio Actions (Split Stems, Record Vocal) with Gold Styling */}
        <div className="flex items-center space-x-3">
          <button
            onClick={triggerStemSeparation}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-[#F9FAFB] hover:bg-[#F3F4F6] text-xs font-bold text-gray-800 border border-[#E5E7EB] hover:border-[#D4AF37] transition-all shadow-2xs"
          >
            <Scissors className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Split Stems</span>
          </button>

          <button
            onClick={handleRecordToggle}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-bold border transition-all ${
              isRecording
                ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-600/30 animate-pulse'
                : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200 hover:border-[#D4AF37] shadow-2xs'
            }`}
          >
            <Mic className="w-3.5 h-3.5 text-rose-600" />
            <span>{isRecording ? 'Stop Recording' : 'Record Vocal'}</span>
          </button>
        </div>
      </footer>

      {/* MODAL: EXPORT STEMS (24-bit / 48kHz WAV multitrack export) */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white border-2 border-[#D4AF37]/50 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div className="flex items-center space-x-2">
                <Download className="w-5 h-5 text-[#D4AF37]" />
                <h3 className="text-base font-black text-gray-900">Export Multitrack Stems</h3>
              </div>
              <button
                onClick={() => setShowExportModal(false)}
                className="text-gray-400 hover:text-gray-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-gray-600 font-medium">
                Render isolated stems with active comping take selections and volume balances in studio broadcast quality:
              </p>

              <div className="space-y-2">
                {tracks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] text-xs"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.color }} />
                      <span className="font-bold text-gray-900">{t.name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-[#B8860B] font-bold">WAV (24-bit / 48kHz)</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end space-x-3">
              <button
                onClick={() => setShowExportModal(false)}
                className="px-4 py-2 rounded-lg bg-[#F3F4F6] hover:bg-[#E5E7EB] text-xs font-semibold text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert('Stems exported successfully! ZIP package generated with Lead Vocals, Guitars, Bass Line, and Drums.');
                  setShowExportModal(false);
                }}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-xs font-black text-black shadow-md shadow-[#D4AF37]/35"
              >
                Download Stems (.ZIP)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: AI STEM SPLIT */}
      {showSplitStemsModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white border-2 border-[#D4AF37]/50 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-[#D4AF37]" />
                <h3 className="text-base font-black text-gray-900">AI Neural Stem Separation</h3>
              </div>
              <button
                onClick={() => setShowSplitStemsModal(false)}
                className="text-gray-400 hover:text-gray-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-gray-600 font-medium">
                Separating composite mix into isolated high-fidelity channels: Lead Vocals, Guitars, Bass Line, and Drums.
              </p>

              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-[#B8860B] font-bold">
                    {isSplitting ? 'Analyzing harmonic spectrum...' : 'Stem Splitting Complete'}
                  </span>
                  <span className="text-gray-900 font-black">{splitProgress}%</span>
                </div>
                <div className="w-full h-2.5 bg-[#F3F4F6] rounded-full overflow-hidden border border-[#E5E7EB]">
                  <div
                    className="h-full bg-gradient-to-r from-[#D4AF37] via-amber-400 to-[#D4AF37] transition-all duration-300"
                    style={{ width: `${splitProgress}%` }}
                  />
                </div>
              </div>

              {/* Stems status badges */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] flex items-center justify-between">
                  <span className="font-bold text-gray-800">Lead Vocals</span>
                  <span className="text-pink-600 font-black">{splitProgress >= 30 ? 'Ready' : 'Splitting...'}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] flex items-center justify-between">
                  <span className="font-bold text-gray-800">Guitars</span>
                  <span className="text-blue-600 font-black">{splitProgress >= 60 ? 'Ready' : 'Splitting...'}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] flex items-center justify-between">
                  <span className="font-bold text-gray-800">Bass Line</span>
                  <span className="text-purple-600 font-black">{splitProgress >= 80 ? 'Ready' : 'Splitting...'}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] flex items-center justify-between">
                  <span className="font-bold text-gray-800">Drums</span>
                  <span className="text-emerald-600 font-black">{splitProgress >= 100 ? 'Ready' : 'Splitting...'}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end space-x-3">
              <button
                onClick={() => setShowSplitStemsModal(false)}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-xs font-black text-black shadow-md shadow-[#D4AF37]/30"
              >
                {isSplitting ? 'Processing...' : 'Apply Stems to Studio'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
