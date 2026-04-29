import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music } from 'lucide-react';
import { motion } from 'motion/react';

const TRACKS = [
  { id: 1, title: 'Cyber Drift', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'Neon Grid', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'Syntax Error', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' }
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => console.error("Auto-play prevented", e));
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const skipBack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const duration = audioRef.current.duration;
      const currentTime = audioRef.current.currentTime;
      if (duration) {
        setProgress((currentTime / duration) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    skipForward();
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(parseFloat(e.target.value));
    setIsMuted(false);
  };

  return (
    <div className="bg-gray-900/80 backdrop-blur-md border border-fuchsia-500/30 p-6 rounded-2xl shadow-[0_0_20px_rgba(217,70,239,0.15)] flex flex-col gap-4 w-full max-w-sm shrink-0 h-fit">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
      
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-fuchsia-600 to-purple-800 flex items-center justify-center p-[2px] shadow-[0_0_15px_rgba(217,70,239,0.4)] animate-pulse">
           <div className="bg-gray-900 w-full h-full rounded-full flex items-center justify-center relative overflow-hidden">
             {isPlaying && <div className="absolute inset-0 bg-fuchsia-500/20 blur-md rounded-full" />}
             <Music className="w-5 h-5 text-fuchsia-400 z-10" />
           </div>
        </div>
        <div className="flex-1 overflow-hidden">
          <h3 className="text-fuchsia-100 font-medium truncate tracking-wider">{currentTrack.title}</h3>
          <p className="text-fuchsia-400/60 text-xs font-mono uppercase tracking-widest mt-1">AI Gen Track 0{currentTrackIndex + 1}</p>
        </div>
      </div>

      <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden mt-2">
        <motion.div 
          className="h-full bg-gradient-to-r from-fuchsia-500 to-purple-500"
          style={{ width: `${progress}%` }}
          layout
        />
      </div>

      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-3 text-fuchsia-400">
          <button onClick={skipBack} className="hover:text-fuchsia-300 transition-colors p-2 hover:bg-fuchsia-500/10 rounded-full">
            <SkipBack className="w-5 h-5" />
          </button>
          
          <button 
            onClick={togglePlay} 
            className="w-12 h-12 flex items-center justify-center bg-fuchsia-500 hover:bg-fuchsia-400 text-gray-900 rounded-full shadow-[0_0_15px_rgba(217,70,239,0.5)] transition-all transform hover:scale-105 active:scale-95"
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
          </button>
          
          <button onClick={skipForward} className="hover:text-fuchsia-300 transition-colors p-2 hover:bg-fuchsia-500/10 rounded-full">
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 text-fuchsia-400 group">
          <button onClick={() => setIsMuted(!isMuted)} className="p-2 hover:bg-fuchsia-500/10 rounded-full">
            {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <div className="w-16 h-1 bg-gray-800 rounded-full overflow-hidden relative opacity-50 group-hover:opacity-100 transition-opacity">
            <input 
              type="range" 
              min="0" max="1" step="0.01" 
              value={isMuted ? 0 : volume} 
              onChange={handleVolumeChange}
              className="absolute inset-0 w-full opacity-0 cursor-pointer z-10"
            />
            <div 
              className="h-full bg-fuchsia-500 absolute left-0 top-0 pointer-events-none" 
              style={{ width: `${isMuted ? 0 : volume * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
