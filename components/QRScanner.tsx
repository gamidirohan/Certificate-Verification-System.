import React, { useEffect, useRef, useState } from 'react';

// jsQR is loaded globally via script tag in index.html
declare const jsQR: (data: Uint8ClampedArray, width: number, height: number, options?: any) => { data: string } | null;

interface QRScannerProps {
  onScan: (data: string) => void;
  onClose: () => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({ onScan, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [hasTorch, setHasTorch] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  // Helper to stop all tracks
  const stopMediaTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  // Initialize camera
  useEffect(() => {
    const startCamera = async () => {
      // Cleanup previous stream
      stopMediaTracks();
      setIsReady(false);
      setHasTorch(false);
      setTorchOn(false);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: facingMode } 
        });
        streamRef.current = stream;

        // Check for torch capability
        const track = stream.getVideoTracks()[0];
        // Capabilities might not be supported in all browsers
        const capabilities = track.getCapabilities ? track.getCapabilities() : {};
        
        // @ts-ignore - torch is not yet in the standard TypeScript definition for MediaTrackCapabilities
        if (capabilities.torch) {
            setHasTorch(true);
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          // Required for iOS Safari
          videoRef.current.setAttribute("playsinline", "true"); 
          
          videoRef.current.onloadedmetadata = () => {
             videoRef.current?.play().catch(e => console.error("Play error:", e));
             setIsReady(true);
             if (!requestRef.current) {
                requestRef.current = requestAnimationFrame(tick);
             }
          };
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError("Unable to access camera. Please ensure you have granted camera permissions.");
      }
    };

    startCamera();

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
        requestRef.current = 0;
      }
      stopMediaTracks();
    };
  }, [facingMode]);

  const tick = () => {
    if (videoRef.current && canvasRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      if (ctx) {
        canvas.height = video.videoHeight;
        canvas.width = video.videoWidth;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        
        if (typeof jsQR !== 'undefined') {
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: "dontInvert",
            });

            if (code && code.data) {
                onScan(code.data);
                // Don't loop anymore if scanned
                return; 
            }
        }
      }
    }
    requestRef.current = requestAnimationFrame(tick);
  };

  const toggleTorch = async () => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    try {
        const newTorchStatus = !torchOn;
        await track.applyConstraints({
            advanced: [{ torch: newTorchStatus } as any]
        });
        setTorchOn(newTorchStatus);
    } catch (e) {
        console.error("Error toggling torch", e);
    }
  };

  const toggleCamera = () => {
      setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-xl overflow-hidden shadow-2xl w-full max-w-md relative flex flex-col h-full max-h-[80vh] md:h-auto">
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
           <h3 className="font-semibold text-slate-800 flex items-center gap-2">
             <i className="fas fa-qrcode text-brand-600"></i> Scan QR Code
           </h3>
           <button 
             onClick={onClose}
             className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-200 text-slate-500 transition-colors"
           >
             <i className="fas fa-times"></i>
           </button>
        </div>

        {/* Camera View */}
        <div className="relative bg-black flex-grow md:aspect-[3/4] flex items-center justify-center overflow-hidden">
          {error ? (
            <div className="text-center p-6 text-white/80">
              <i className="fas fa-video-slash text-4xl mb-3 opacity-50"></i>
              <p className="text-sm">{error}</p>
            </div>
          ) : (
            <>
               <video 
                 ref={videoRef} 
                 className="absolute inset-0 w-full h-full object-cover" 
                 playsInline 
                 muted 
               />
               <canvas ref={canvasRef} className="hidden" />
               
               {/* Scanning Overlay UI */}
               <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-64 h-64 border-2 border-brand-400/50 rounded-lg relative">
                      <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-brand-500 -mt-1 -ml-1"></div>
                      <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-brand-500 -mt-1 -mr-1"></div>
                      <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-brand-500 -mb-1 -ml-1"></div>
                      <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-brand-500 -mb-1 -mr-1"></div>
                      
                      {/* Scanning Line Animation */}
                      <div className="absolute left-0 right-0 h-0.5 bg-brand-400/80 shadow-[0_0_12px_rgba(14,165,233,1)] animate-scan-y top-0"></div>
                  </div>
               </div>

               {/* Control Bar Overlay */}
               <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-6 z-10 px-4">
                  {hasTorch && (
                      <button 
                        onClick={toggleTorch}
                        className={`w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-md border transition-all ${torchOn ? 'bg-white/90 text-yellow-500 border-yellow-400' : 'bg-black/40 text-white border-white/20 hover:bg-black/60'}`}
                        title="Toggle Flashlight"
                      >
                         <i className={`fas fa-bolt ${torchOn ? '' : 'text-sm'}`}></i>
                      </button>
                  )}
                  
                  <button 
                    onClick={toggleCamera}
                    className="w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-md border bg-black/40 text-white border-white/20 hover:bg-black/60 transition-all"
                    title="Switch Camera"
                  >
                     <i className="fas fa-sync-alt"></i>
                  </button>
               </div>

               {!isReady && (
                 <div className="absolute inset-0 flex items-center justify-center bg-black z-20">
                   <div className="flex flex-col items-center">
                       <i className="fas fa-circle-notch fa-spin text-brand-500 text-3xl mb-2"></i>
                       <span className="text-white/60 text-xs uppercase tracking-wider">Starting Camera...</span>
                   </div>
                 </div>
               )}
            </>
          )}
        </div>

        {/* Footer instructions */}
        <div className="p-4 bg-white text-center shrink-0">
          <p className="text-sm text-slate-500">
            Center the QR code within the frame to verify automatically.
          </p>
        </div>
      </div>
      <style>{`
        @keyframes scan-y {
          0% { top: 5%; opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { top: 95%; opacity: 0; }
        }
        .animate-scan-y {
          animation: scan-y 2.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};