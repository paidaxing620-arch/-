
import React, { useState, useEffect, useCallback, useRef } from 'react';
import * as THREE from 'three';
import Experience from './components/Experience';
import { cvService } from './services/cvService';
import { AppMode } from './types';

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<AppMode>(AppMode.TREE);
  const [handData, setHandData] = useState<any>(null);
  const [uiVisible, setUiVisible] = useState(true);
  const photoAddedCallbackRef = useRef<((texture: THREE.Texture) => void) | null>(null);

  useEffect(() => {
    const initCV = async () => {
      try {
        await cvService.init();
        setLoading(false);
      } catch (e) {
        console.error("Failed to init CV", e);
        setLoading(false);
      }
    };
    initCV();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'h') {
        setUiVisible(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // CV detection loop
  useEffect(() => {
    let frameId: number;
    const loop = () => {
      const data = cvService.detect();
      if (data) {
        setHandData(data);
        if (data.gesture === 'FIST') setMode(AppMode.TREE);
        else if (data.gesture === 'OPEN') setMode(AppMode.SCATTER);
        else if (data.gesture === 'PINCH') setMode(AppMode.FOCUS);
      } else {
        setHandData(null);
      }
      frameId = requestAnimationFrame(loop);
    };
    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;

    const reader = new FileReader();
    reader.onload = (ev: ProgressEvent<FileReader>) => {
      const result = ev.target?.result;
      if (typeof result === 'string') {
        new THREE.TextureLoader().load(result, (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          if (photoAddedCallbackRef.current) {
            photoAddedCallbackRef.current(t);
            setMode(AppMode.FOCUS);
          }
        });
      }
    };
    reader.readAsDataURL(f);
  };

  const registerPhotoCallback = useCallback((cb: (texture: THREE.Texture) => void) => {
    photoAddedCallbackRef.current = cb;
  }, []);

  return (
    <div className="relative w-full h-full bg-black overflow-hidden select-none">
      {/* Loading Screen */}
      {loading && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black transition-opacity duration-1000">
          <div className="w-10 h-10 border-t border-solid border-[#d4af37] rounded-full animate-spin mb-4" />
          <p className="cinzel text-[#d4af37] tracking-[0.2em] text-sm animate-pulse">LOADING HOLIDAY MAGIC</p>
        </div>
      )}

      {/* Main UI Overlay */}
      <div className={`absolute inset-0 z-10 flex flex-col items-center pointer-events-none transition-opacity duration-500 ${uiVisible ? 'opacity-100' : 'opacity-0'}`}>
        <header className="mt-12 text-center pointer-events-auto">
          <h1 className="cinzel text-5xl md:text-7xl font-bold bg-gradient-to-b from-white to-[#d4af37] bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(212,175,55,0.5)]">
            Merry Christmas
          </h1>
        </header>

        <div className="mt-auto mb-16 flex flex-col items-center gap-4">
          <label className="upload-wrapper group pointer-events-auto cursor-pointer">
            <div className="px-8 py-3 border border-[#d4af37]/50 rounded-full bg-white/5 backdrop-blur-md text-[#fceea7] cinzel tracking-widest text-sm hover:bg-[#d4af37]/20 hover:border-[#d4af37] transition-all">
              ADD MEMORIES
            </div>
            <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
          </label>
          <p className="text-[#fceea7]/40 text-xs tracking-widest italic">Press 'H' to Hide Controls</p>
        </div>
      </div>

      {/* Interaction Hints (Only if hand detected) */}
      {handData && uiVisible && (
        <div className="absolute bottom-4 left-4 z-20 cinzel text-[#d4af37] text-[10px] tracking-widest bg-black/40 p-2 rounded backdrop-blur">
          <div className={handData.gesture === 'FIST' ? 'text-white' : ''}>FIST: TREE MODE</div>
          <div className={handData.gesture === 'OPEN' ? 'text-white' : ''}>OPEN: SCATTER MODE</div>
          <div className={handData.gesture === 'PINCH' ? 'text-white' : ''}>PINCH: FOCUS PHOTO</div>
        </div>
      )}

      {/* Experience Canvas */}
      <Experience mode={mode} handData={handData} onPhotoAdded={registerPhotoCallback} />
    </div>
  );
};

export default App;
