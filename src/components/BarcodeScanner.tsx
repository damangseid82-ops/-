import React, { useState, useRef, useEffect } from 'react';
import { MailItem } from '../types';
import { Camera, Search, RefreshCw, Volume2, ShieldCheck, HelpCircle } from 'lucide-react';
import { generateCode39Pattern } from '../utils/barcodeService';

interface BarcodeScannerProps {
  mails: MailItem[];
  onMailFound: (mail: MailItem) => void;
  onNavigateToRegister: () => void;
}

export default function BarcodeScanner({ mails, onMailFound, onNavigateToRegister }: BarcodeScannerProps) {
  const [manualCode, setManualCode] = useState('');
  const [useCamera, setUseCamera] = useState(false);
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'success' | 'error'>('idle');
  const [scannedResult, setScannedResult] = useState<MailItem | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);

  // Play electronic click or scan sound using Web Audio API
  const playBeep = (freq = 880, duration = 0.08) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio context not supported in this frame background", e);
    }
  };

  // Safe camera initializer
  const startCamera = async () => {
    setCameraError(null);
    setScanStatus('scanning');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      // Simulate an automatic search check after 4 seconds of webcam scanning
      scanTimerRef.current = window.setTimeout(() => {
        // Find a random mail to simulate identification
        if (mails.length > 0) {
          const randomIndex = Math.floor(Math.random() * mails.length);
          const matchedMail = mails[randomIndex];
          playBeep(980, 0.12);
          setScannedResult(matchedMail);
          setScanStatus('success');
          onMailFound(matchedMail);
          stopCamera();
        } else {
          setScanStatus('error');
        }
      }, 3500);

    } catch (err: any) {
      console.error(err);
      setCameraError("Impossible d'accéder à la caméra. Vérifiez les permissions de l'iframe.");
      setScanStatus('idle');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (scanTimerRef.current) {
      clearTimeout(scanTimerRef.current);
    }
    setUseCamera(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (scanTimerRef.current) {
        clearTimeout(scanTimerRef.current);
      }
    };
  }, []);

  const handleManualScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;

    setScanStatus('scanning');
    setScannedResult(null);

    setTimeout(() => {
      // Find matches in local database
      const found = mails.find(
        m => m.id.toLowerCase() === manualCode.trim().toLowerCase() ||
             m.barcodeValue.toLowerCase() === manualCode.trim().toLowerCase()
      );

      if (found) {
        playBeep(880, 0.1);
        setScannedResult(found);
        setScanStatus('success');
        onMailFound(found);
      } else {
        playBeep(440, 0.25); // low buzz fail tone
        setScanStatus('error');
        setScannedResult(null);
      }
    }, 600);
  };

  const handleQuickMatch = (code: string) => {
    setManualCode(code);
    playBeep(1200, 0.05);
  };

  return (
    <div id="barcode-scanner-widget" className="max-w-xl mx-auto space-y-6">
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs">
        
        {/* Title */}
        <div className="text-center pb-5 border-b border-gray-50">
          <h2 className="text-base font-semibold text-slate-900">Station de Suivi par Code-Barres</h2>
          <p className="text-xs text-slate-500 mt-1">Scannez ou saisissez un identifiant pour obtenir le statut en temps réel.</p>
        </div>

        {/* Viewfinder block */}
        <div className="my-6">
          {useCamera ? (
            <div className="relative overflow-hidden rounded-xl bg-black aspect-video max-w-sm mx-auto shadow-inner border border-slate-800">
              {/* Webcam Feed */}
              <video
                ref={videoRef}
                className="h-full w-full object-cover"
                playsInline
                muted
              />

              {/* Laser Grid Animation */}
              <div className="absolute inset-x-0 top-1/2 h-0.5 bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)] animate-pulse" />
              <div className="absolute inset-10 border border-slate-100/40 border-dashed rounded-lg flex items-center justify-center">
                <p className="bg-black/60 text-slate-200 text-[10px] px-2 py-1 rounded font-mono uppercase tracking-wider">
                  Aligner avec le Code-Barre...
                </p>
              </div>

              {/* Stop camera button */}
              <button
                type="button"
                onClick={stopCamera}
                className="absolute bottom-3 right-3 bg-red-600 text-white text-[10px] uppercase font-bold py-1 px-2.5 rounded-md hover:bg-red-700 transition-colors"
              >
                Arrêter Caméra
              </button>
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-xl bg-slate-900 border border-slate-800 aspect-video max-w-sm mx-auto flex flex-col items-center justify-center p-6 text-center text-white">
              <div className="h-12 w-12 rounded-full bg-slate-800 flex items-center justify-center text-indigo-400 mb-3 animate-pulse">
                <Camera className="h-5 w-5" />
              </div>
              <h3 className="text-xs font-semibold">Numériseur Webcam Intégré</h3>
              <p className="text-[10px] text-slate-400 max-w-xs mt-1">Simulez le scannage direct du code à l'aide de la caméra de votre tablette ou smartphone.</p>
              <button
                type="button"
                onClick={() => {
                  setUseCamera(true);
                  setTimeout(startCamera, 100);
                }}
                className="mt-4 inline-flex items-center gap-1.5 cursor-pointer rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition"
              >
                Activer la caméra
              </button>
            </div>
          )}
        </div>

        {/* Camera Permission Error indicator */}
        {cameraError && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-100 max-w-sm mx-auto mb-4">
            <p className="font-medium">⚠️ {cameraError}</p>
            <p className="text-[10px] mt-0.5 text-red-600/80">Veuillez plutôt utiliser la simulation laser ci-dessous.</p>
          </div>
        )}

        {/* Manual laser Gun Entry */}
        <div className="max-w-sm mx-auto">
          <form onSubmit={handleManualScan} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Saisir ou simuler un bip Pistolet de caisse
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Ex : ARR-2026-1052"
                  className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none font-mono"
                />
                
                <button
                  type="submit"
                  disabled={scanStatus === 'scanning'}
                  className="absolute right-1.5 top-1.5 rounded-md bg-slate-900 text-white px-3 py-1 text-[10px] font-semibold hover:bg-slate-850"
                >
                  {scanStatus === 'scanning' ? 'Saisie...' : 'BIP'}
                </button>
              </div>
            </div>
          </form>

          {/* Quick Click shortcuts */}
          <div className="mt-4 pt-4 border-t border-gray-50">
            <span className="text-[10px] font-bold uppercase text-slate-400 block mb-2">Simulateur - Codes à scanner :</span>
            <div className="flex flex-wrap gap-1.5">
              {mails.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleQuickMatch(item.id)}
                  className="font-mono text-[10px] px-2 py-1 rounded bg-slate-150 text-slate-700 border border-slate-200/50 hover:bg-slate-200 hover:text-slate-900 transition"
                >
                  🎯 {item.id}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Tracking Result Card */}
        {scanStatus !== 'idle' && (
          <div className="mt-6 pt-5 border-t border-gray-100 max-w-sm mx-auto animate-fadeIn">
            {scanStatus === 'scanning' && (
              <div className="flex items-center justify-center gap-2 text-xs text-slate-500 py-3">
                <RefreshCw className="h-4 w-4 animate-spin text-indigo-500" />
                Recherche de l'identifiant dans le registre sécurisé...
              </div>
            )}

            {scanStatus === 'success' && scannedResult && (
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/20 p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-emerald-800">
                  <ShieldCheck className="h-4.5 w-4.5" />
                  <h4 className="text-xs font-semibold">Code Reconnu - Statut En Temps Réel</h4>
                </div>
                
                <div className="text-xs space-y-1.5 text-slate-700">
                  <p className="font-semibold text-slate-900">{scannedResult.title}</p>
                  <div className="grid grid-cols-2 text-[11px] pt-1">
                    <div>
                      <span className="text-slate-400">Origine :</span> <span className="font-medium">{scannedResult.direction === 'arrivee' ? '📥 Arrivée' : '📤 Départ'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Statut :</span> <span className="font-mono bg-indigo-50 text-indigo-700 rounded px-1.5 py-0.2 ml-1 text-[10.5px] uppercase">{scannedResult.status}</span>
                    </div>
                  </div>
                  
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => onMailFound(scannedResult)}
                      className="w-full text-center bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg py-1.5 text-xs font-semibold transition"
                    >
                      Ouvrir la fiche de suivi complète
                    </button>
                  </div>
                </div>
              </div>
            )}

            {scanStatus === 'error' && (
              <div className="rounded-xl border border-red-100 bg-red-50/10 p-4 text-center">
                <p className="text-xs font-semibold text-red-800">⚠️ Code introuvable dans le système</p>
                <p className="text-[10px] text-slate-500 mt-1">Avez-vous enregistré ce courrier ? Le code-barre peut ne pas exister ou avoir été supprimé de la base.</p>
                <button
                  type="button"
                  onClick={onNavigateToRegister}
                  className="mt-3 inline-block text-xs font-bold text-indigo-700 underline"
                >
                  Enregistrer un nouveau courrier maintenant
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
