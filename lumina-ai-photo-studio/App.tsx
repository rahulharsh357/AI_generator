
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { 
  Upload, 
  Download, 
  RotateCcw, 
  ChevronRight, 
  Sparkles,
  Layers,
  CheckCircle2,
  AlertCircle,
  X,
  Share2,
  Eraser as EraserIcon,
  Brush
} from 'lucide-react';
import Header from './components/Header';
import HistorySidebar from './components/HistorySidebar';
import LoadingOverlay from './components/LoadingOverlay';
import { TOOLS, NEGATIVE_PROMPT, REALISTIC_TEMPLATE } from './constants';
import { EditorTool, ImageHistoryItem, ToolConfig } from './types';
import { generateImage, editImage } from './services/geminiService';

const App: React.FC = () => {
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<EditorTool>(EditorTool.Generate);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<ImageHistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [brushSize, setBrushSize] = useState(30);
  const [isDrawing, setIsDrawing] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('lumina_history');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('lumina_history', JSON.stringify(history));
  }, [history]);

  // Clear canvas when tool changes or image changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [activeTool, currentImage]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setCurrentImage(result);
        setOriginalImage(result);
        setActiveTool(EditorTool.Upscale); 
      };
      reader.readAsDataURL(file);
    }
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (activeTool !== EditorTool.ObjectRemove) return;
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.beginPath();
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || activeTool !== EditorTool.ObjectRemove || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    // Scaling coordinates if canvas is resized by CSS
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ff00ff'; // Magenta for visibility

    ctx.lineTo(x * scaleX, y * scaleY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x * scaleX, y * scaleY);
  };

  const clearMask = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const getMergedImageWithMask = (): string | null => {
    if (!currentImage || !canvasRef.current || !imgRef.current) return null;
    
    const tempCanvas = document.createElement('canvas');
    const img = imgRef.current;
    tempCanvas.width = img.naturalWidth;
    tempCanvas.height = img.naturalHeight;
    
    const ctx = tempCanvas.getContext('2d');
    if (!ctx) return null;

    // Draw original image
    ctx.drawImage(img, 0, 0);

    // Draw mask overlay
    ctx.drawImage(canvasRef.current, 0, 0, tempCanvas.width, tempCanvas.height);

    return tempCanvas.toDataURL('image/png');
  };

  const handleProcess = async () => {
    if (activeTool === EditorTool.Generate && !prompt) {
      setError("Please enter a prompt to generate an image.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      let result: string | null = null;
      const tool = TOOLS.find(t => t.id === activeTool);
      const fullPrompt = `${tool?.promptPrefix || ''} ${prompt} . Ensure ${REALISTIC_TEMPLATE}. Avoid ${NEGATIVE_PROMPT}`;

      if (activeTool === EditorTool.Generate) {
        result = await generateImage(fullPrompt);
      } else if (currentImage) {
        let inputImage = currentImage;
        
        // If using object remove, merge the mask into the image first
        if (activeTool === EditorTool.ObjectRemove) {
          const merged = getMergedImageWithMask();
          if (merged) inputImage = merged;
        }

        result = await editImage(inputImage, fullPrompt);
      }

      if (result) {
        const newItem: ImageHistoryItem = {
          id: Date.now().toString(),
          url: result,
          prompt: prompt || tool?.label || 'AI Edit',
          timestamp: Date.now(),
          type: activeTool === EditorTool.Generate ? 'generation' : 'edit'
        };
        setHistory([newItem, ...history]);
        setCurrentImage(result);
        if (activeTool === EditorTool.ObjectRemove) clearMask();
      } else {
        setError("Failed to process image. The model might have filtered the content.");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!currentImage) return;
    const link = document.createElement('a');
    link.href = currentImage;
    link.download = `lumina-ai-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    setCurrentImage(originalImage);
    clearMask();
  };

  const selectedTool = TOOLS.find(t => t.id === activeTool);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200">
      <Header />

      <main className="flex-1 flex overflow-hidden">
        {/* Main Editor Area */}
        <div className="flex-1 flex flex-col min-w-0">
          
          <div className="flex-1 relative bg-slate-900/30 p-4 md:p-8 flex items-center justify-center overflow-hidden">
            {isLoading && <LoadingOverlay />}
            
            {currentImage ? (
              <div className="relative group max-w-full max-h-full flex items-center justify-center">
                <img 
                  ref={imgRef}
                  src={currentImage} 
                  alt="Editor View" 
                  className="max-w-full max-h-full rounded-2xl shadow-2xl object-contain border border-white/5 ring-1 ring-white/10" 
                />

                {/* Drawing Layer for Object Removal */}
                {activeTool === EditorTool.ObjectRemove && (
                  <canvas
                    ref={canvasRef}
                    width={imgRef.current?.naturalWidth || 1024}
                    height={imgRef.current?.naturalHeight || 1024}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseOut={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="absolute inset-0 w-full h-full cursor-crosshair z-10 opacity-70"
                    style={{ touchAction: 'none' }}
                  />
                )}
                
                {/* Image Controls Overlay */}
                <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                  <button 
                    onClick={handleDownload}
                    className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-all shadow-xl"
                    title="Download High-Res"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={handleReset}
                    className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-all shadow-xl"
                    title="Reset to Original"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>
                  <button 
                    className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-all shadow-xl"
                    title="Share"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Tool Settings Overlay (e.g. Brush Size) */}
                {activeTool === EditorTool.ObjectRemove && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-md px-6 py-3 rounded-2xl border border-slate-700 flex items-center gap-6 z-20 shadow-2xl animate-in slide-in-from-bottom-4">
                    <div className="flex items-center gap-3">
                      <Brush className="w-4 h-4 text-slate-400" />
                      <input 
                        type="range" 
                        min="5" 
                        max="100" 
                        value={brushSize} 
                        onChange={(e) => setBrushSize(parseInt(e.target.value))}
                        className="w-32 accent-blue-500"
                      />
                      <span className="text-xs font-mono text-slate-400 w-6">{brushSize}</span>
                    </div>
                    <div className="w-px h-6 bg-slate-700" />
                    <button 
                      onClick={clearMask}
                      className="text-xs font-semibold text-slate-400 hover:text-white transition-colors flex items-center gap-1"
                    >
                      <EraserIcon className="w-4 h-4" />
                      Clear Mask
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div 
                className="w-full max-w-2xl aspect-video rounded-3xl border-2 border-dashed border-slate-700 bg-slate-900/50 flex flex-col items-center justify-center p-12 text-center group hover:border-blue-500/50 hover:bg-slate-900 transition-all cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-20 h-20 rounded-full bg-blue-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Upload className="w-10 h-10 text-blue-500" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Upload your photo</h3>
                <p className="text-slate-400 mb-8 max-w-sm">
                  Start by uploading an image to edit, or use the generator to create something from scratch.
                </p>
                <button className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-600/20">
                  Select File
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleFileUpload} 
                />
              </div>
            )}
          </div>

          {/* Prompt & Action Bar */}
          <div className="p-4 md:p-6 bg-slate-900/80 border-t border-slate-800 backdrop-blur-xl">
            <div className="max-w-4xl mx-auto space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/50 rounded-xl text-red-400 text-sm animate-in slide-in-from-bottom-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <p className="flex-1">{error}</p>
                  <button onClick={() => setError(null)}><X className="w-4 h-4" /></button>
                </div>
              )}

              {activeTool === EditorTool.ObjectRemove && (
                <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-xl flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                    <Brush className="w-4 h-4" />
                  </div>
                  <p className="text-xs text-blue-100/80">
                    <span className="font-bold text-blue-400">Magic Eraser Active:</span> Paint over the objects you want to remove. The AI will replace them with the surrounding background.
                  </p>
                </div>
              )}

              <div className="relative group">
                <div className="absolute inset-0 bg-blue-500/5 rounded-2xl blur-xl group-focus-within:bg-blue-500/10 transition-colors"></div>
                <div className="relative flex flex-col md:flex-row gap-3">
                  <div className="flex-1 relative">
                    <input 
                      type="text"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleProcess()}
                      placeholder={
                        activeTool === EditorTool.Generate 
                          ? "Describe the image you want to create..." 
                          : activeTool === EditorTool.ObjectRemove 
                            ? "Any extra instructions for object removal? (Optional)"
                            : "Describe the changes you want to apply..."
                      }
                      className="w-full bg-slate-800 border border-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl px-5 py-4 text-white placeholder-slate-500 outline-none transition-all pr-12"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none">
                      <ChevronRight className="w-5 h-5" />
                    </div>
                  </div>
                  <button 
                    onClick={handleProcess}
                    disabled={isLoading || (!currentImage && activeTool !== EditorTool.Generate)}
                    className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-slate-700 disabled:to-slate-700 disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-2 min-w-[160px]"
                  >
                    {activeTool === EditorTool.Generate ? <Sparkles className="w-5 h-5" /> : <Layers className="w-5 h-5" />}
                    {isLoading ? 'Processing...' : activeTool === EditorTool.Generate ? 'Generate' : activeTool === EditorTool.ObjectRemove ? 'Erase Objects' : 'Enhance'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 justify-center">
                {activeTool === EditorTool.Generate && (
                  <>
                    <button onClick={() => setPrompt("A futuristic cityscape at sunset, neon lighting, volumetric atmosphere")} className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-full text-xs text-slate-400 border border-slate-700 transition-colors">Future City</button>
                    <button onClick={() => setPrompt("Professional studio portrait of a woman, natural lighting, high fashion style")} className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-full text-xs text-slate-400 border border-slate-700 transition-colors">Studio Portrait</button>
                    <button onClick={() => setPrompt("Macro shot of a butterfly on a vibrant flower, dew drops, blurred background")} className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-full text-xs text-slate-400 border border-slate-700 transition-colors">Macro Nature</button>
                  </>
                )}
                {activeTool === EditorTool.Custom && currentImage && (
                  <>
                    <button onClick={() => setPrompt("Add a retro vintage film filter with grain and warm colors")} className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-full text-xs text-slate-400 border border-slate-700 transition-colors">Retro Filter</button>
                    <button onClick={() => setPrompt("Convert this image to black and white with high contrast dramatic lighting")} className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-full text-xs text-slate-400 border border-slate-700 transition-colors">Dramatic B&W</button>
                    <button onClick={() => setPrompt("Make the subject pop by blurring the background more aggressively")} className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-full text-xs text-slate-400 border border-slate-700 transition-colors">More Bokeh</button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tools Panel */}
        <aside className="w-20 md:w-64 border-l border-slate-800 bg-slate-900 flex flex-col shrink-0">
          <div className="p-4 border-b border-slate-800 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse hidden md:block"></div>
            <h2 className="font-bold text-sm text-slate-400 uppercase tracking-widest hidden md:block">Studio Tools</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2 md:p-4 space-y-2">
            {TOOLS.map((tool) => (
              <button
                key={tool.id}
                onClick={() => setActiveTool(tool.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group ${
                  activeTool === tool.id 
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-transparent'
                }`}
                title={tool.description}
              >
                <div className={`${activeTool === tool.id ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}`}>
                  {tool.icon}
                </div>
                <div className="text-left hidden md:block">
                  <p className="text-sm font-semibold">{tool.label}</p>
                </div>
                {activeTool === tool.id && (
                  <CheckCircle2 className="w-4 h-4 ml-auto hidden md:block" />
                )}
              </button>
            ))}
          </div>

          <div className="p-4 border-t border-slate-800 hidden md:block">
            <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase">GPU Usage</span>
                <span className="text-[10px] font-bold text-blue-500">Normal</span>
              </div>
              <div className="w-full bg-slate-700 h-1 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full w-[35%]"></div>
              </div>
            </div>
          </div>
        </aside>

        {/* History Sidebar */}
        <HistorySidebar 
          history={history} 
          onSelectItem={(item) => {
            setCurrentImage(item.url);
            setOriginalImage(item.url);
          }}
          onClear={() => setHistory([])}
        />
      </main>
    </div>
  );
};

export default App;
