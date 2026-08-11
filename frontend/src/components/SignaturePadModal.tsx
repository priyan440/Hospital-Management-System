import React, { useRef, useState, useEffect } from 'react';
import { X, Check, RotateCcw, Upload, PenTool } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

interface SignaturePadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (signatureBase64: String) => void;
}

export const SignaturePadModal: React.FC<SignaturePadModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'draw' | 'upload'>('draw');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && activeTab === 'draw') {
      setTimeout(initCanvas, 100);
    }
  }, [isOpen, activeTab]);

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    canvas.width = canvas.parentElement?.clientWidth || 500;
    canvas.height = 200;

    ctx.strokeStyle = '#0A4D8C'; // Deep medical blue
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Fill white background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    setHasDrawn(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    initCanvas();
    setHasDrawn(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError('Image file must be under 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
        setHasDrawn(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveSignature = async () => {
    setError('');
    let finalBase64 = '';

    if (activeTab === 'draw') {
      const canvas = canvasRef.current;
      if (!canvas || !hasDrawn) {
        setError('Please draw your signature first');
        return;
      }
      finalBase64 = canvas.toDataURL('image/png');
    } else {
      if (!uploadedImage) {
        setError('Please upload a signature PNG image');
        return;
      }
      finalBase64 = uploadedImage;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('hms_token');
      await axios.post(
        `${API_BASE_URL}/profile/signature`,
        { signature: finalBase64 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onSuccess(finalBase64);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save digital signature');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-[24px] shadow-2xl border border-slate-100 w-full max-w-lg overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#0A4D8C] to-[#00A6B4] p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <PenTool size={22} />
            <div>
              <h3 className="font-bold text-lg leading-snug">Digital Signature Management</h3>
              <p className="text-xs text-teal-100">Upload or draw signature for automated PDF generation</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/20 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 flex flex-col gap-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-semibold border border-red-100">
              {error}
            </div>
          )}

          {/* Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('draw')}
              className={`flex-1 py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                activeTab === 'draw' ? 'bg-white text-[#0A4D8C] shadow-sm' : 'text-slate-500'
              }`}
            >
              <PenTool size={14} /> Draw Signature Pad
            </button>
            <button
              onClick={() => setActiveTab('upload')}
              className={`flex-1 py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                activeTab === 'upload' ? 'bg-white text-[#0A4D8C] shadow-sm' : 'text-slate-500'
              }`}
            >
              <Upload size={14} /> Upload PNG Signature
            </button>
          </div>

          {activeTab === 'draw' ? (
            <div className="flex flex-col gap-2">
              <div className="border-2 border-dashed border-slate-200 rounded-xl overflow-hidden bg-white relative">
                <canvas
                  ref={canvasRef}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full h-[200px] cursor-crosshair touch-none"
                />
                {!hasDrawn && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-slate-300 font-semibold text-sm">
                    Sign Here Using Mouse or Touch
                  </div>
                )}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-red-500 transition-colors py-1 px-2"
                >
                  <RotateCcw size={14} /> Clear Canvas
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <label className="border-2 border-dashed border-slate-200 hover:border-[#0A4D8C] rounded-xl p-6 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-2 bg-slate-50 hover:bg-slate-100/50">
                <Upload size={28} className="text-[#0A4D8C]" />
                <span className="font-bold text-slate-700 text-xs">Click to Upload Signature PNG</span>
                <span className="text-[10px] text-slate-400">Transparent PNG recommended (Max 2MB)</span>
                <input type="file" accept="image/png,image/jpeg" onChange={handleFileUpload} className="hidden" />
              </label>

              {uploadedImage && (
                <div className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-center">
                  <img src={uploadedImage} alt="Uploaded Signature Preview" className="max-h-24 object-contain" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveSignature}
            disabled={loading || !hasDrawn}
            className="px-5 py-2.5 rounded-xl bg-[#0A4D8C] hover:bg-[#083c6e] text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-[#0a4d8c20] disabled:opacity-50 transition-all"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <Check size={16} />
            )}
            Save Digital Signature
          </button>
        </div>
      </div>
    </div>
  );
};
