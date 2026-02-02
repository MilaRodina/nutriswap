
import React, { useRef, useState, useCallback } from 'react';
import { Camera, X, RefreshCw, Zap } from 'lucide-react';

interface CameraScannerProps {
  onScan: (base64Image: string) => void;
  onClose: () => void;
}

export const CameraScanner: React.FC<CameraScannerProps> = ({ onScan, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, 
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setIsActive(true);
      }
    } catch (err) {
      alert("Не удалось получить доступ к камере. Проверьте разрешения.");
      onClose();
    }
  };

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsActive(false);
  }, [stream]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.8);
        const base64 = dataUrl.split(',')[1];
        onScan(base64);
        stopCamera();
        onClose();
      }
    }
  };

  React.useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  return (
    <div className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center">
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        className="h-full w-full object-cover"
      />
      
      {/* HUD Overlay */}
      <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none flex items-center justify-center">
        <div className="w-64 h-64 border-2 border-lime-400 rounded-3xl relative">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-lime-400 -mt-1 -ml-1 rounded-tl-lg"></div>
          <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-lime-400 -mt-1 -mr-1 rounded-tr-lg"></div>
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-lime-400 -mb-1 -ml-1 rounded-bl-lg"></div>
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-lime-400 -mb-1 -mr-1 rounded-br-lg"></div>
        </div>
      </div>

      <div className="absolute top-10 left-0 right-0 px-6 flex justify-between items-center">
        <button onClick={onClose} className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white">
          <X size={24} />
        </button>
        <div className="text-white font-bold bg-black/40 px-4 py-2 rounded-full backdrop-blur-sm flex items-center gap-2">
            <Zap size={16} className="text-lime-400 fill-lime-400" />
            ИИ-Сканер
        </div>
        <div className="w-10"></div>
      </div>

      <div className="absolute bottom-12 flex flex-col items-center gap-6 w-full">
        <p className="text-white/80 text-sm font-medium bg-black/40 px-4 py-2 rounded-xl backdrop-blur-sm">
            Наведите камеру на продукт или этикетку
        </p>
        <button 
          onClick={capturePhoto}
          className="w-20 h-20 bg-white rounded-full border-8 border-white/30 active:scale-90 transition-transform flex items-center justify-center"
        >
          <div className="w-14 h-14 bg-lime-400 rounded-full shadow-lg"></div>
        </button>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
