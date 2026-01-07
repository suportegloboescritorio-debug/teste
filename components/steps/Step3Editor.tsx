"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useRef, useEffect } from "react";
import { Download, Palette, Calendar, Share2, Move, Check, ArrowRight, Minus, Plus } from "lucide-react";

interface Step3EditorProps {
    beforeImage: string;
    afterImage: string;
    beforeData: { date: string; weight: string };
    // Alignment prop removed from input, handled internally now
    onReset: () => void;
}

// Internal State for Alignment
interface AlignmentState {
    x: number;
    y: number;
    scale: number;
}

export default function Step3Editor({ beforeImage, afterImage, beforeData, onReset }: Step3EditorProps) {
    // State
    const [currentWeight, setCurrentWeight] = useState("");
    const [logo, setLogo] = useState<string | null>(null);
    const [accentColor, setAccentColor] = useState("#22c55e"); // Green 500
    const [isGenerating, setIsGenerating] = useState(false);
    const [daysElapsed, setDaysElapsed] = useState<number>(0);
    const [footerText, setFooterText] = useState("");

    // Alignment State
    const [mode, setMode] = useState<"align" | "style">("align");
    const [alignment, setAlignment] = useState<AlignmentState>({ x: 0, y: 0, scale: 1 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Derived
    const weightDiff = currentWeight ? (parseFloat(currentWeight) - parseFloat(beforeData.weight)).toFixed(1) : null;
    const isWeightLoss = weightDiff ? parseFloat(weightDiff) < 0 : false;

    useEffect(() => {
        if (beforeData.date) {
            const start = new Date(beforeData.date);
            const end = new Date();
            const diffTime = Math.abs(end.getTime() - start.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            setDaysElapsed(diffDays);
        }
    }, [beforeData.date]);

    // --- Alignment Handlers ---
    const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
        if (mode !== "align") return;
        setIsDragging(true);
        const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
        setDragStart({ x: clientX - alignment.x, y: clientY - alignment.y });
    };

    const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDragging || mode !== "align") return;
        const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
        setAlignment(prev => ({ ...prev, x: clientX - dragStart.x, y: clientY - dragStart.y }));
    };

    const handleMouseUp = () => setIsDragging(false);

    // --- Canvas Generation ---
    const handleDownload = async () => {
        setIsGenerating(true);
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // High Res Settings
        const width = 1080;
        const height = 1350; // 4:5 Instagram Portrait
        canvas.width = width;
        canvas.height = height;

        // Draw Background (White Clean)
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);

        const loadImage = (src: string) => new Promise<HTMLImageElement>((resolve) => {
            const img = new Image();
            // img.crossOrigin = "anonymous"; // Removed to fix Blob URL download issues
            img.onload = () => resolve(img);
            img.onerror = () => resolve(img); // Try to proceed even if error
            img.src = src;
        });

        try {
            const imgBefore = await loadImage(beforeImage);
            const imgAfter = await loadImage(afterImage);

            // Layout: Side by Side
            const gap = 10;
            const margin = 20;
            const totalW = width - (margin * 2);
            const halfWidth = (totalW - gap) / 2;
            const imageAreaHeight = height * 0.65; // Reduced to 65% height to fit footer
            const yOffset = 160; // Reduced header space

            // Draw Helper
            const drawCover = (img: HTMLImageElement, x: number, y: number, w: number, h: number, align?: AlignmentState) => {
                ctx.save();
                ctx.beginPath();
                ctx.roundRect(x, y, w, h, 20); // Rounded corners
                ctx.clip();

                if (align) {
                    // Map visual alignment to canvas
                    // Simple approach: Center + Offset + Scale
                    // We need a uniform scale factor based on container width vs canvas width
                    // Visual Container Width = ~400px (depends on screen)
                    // Canvas Half Width = ~515px
                    // Scale Factor ~ 1.25 -> 1.5
                    // Let's rely on Relative Scale

                    const containerW = containerRef.current?.offsetWidth || 1;
                    // The 'after' image in Step 3 preview takes 50% of containerW
                    const previewImageW = containerW / 2;
                    const ratio = w / previewImageW;

                    const cx = x + w / 2;
                    const cy = y + h / 2;

                    ctx.translate(cx, cy);
                    ctx.translate(align.x * ratio, align.y * ratio);
                    ctx.scale(align.scale, align.scale);

                    const s = Math.max(w / img.width, h / img.height);
                    ctx.drawImage(img, -img.width * s / 2, -img.height * s / 2, img.width * s, img.height * s);

                } else {
                    const s = Math.max(w / img.width, h / img.height);
                    const xPos = x + (w / 2) - (img.width * s) / 2;
                    const yPos = y + (h / 2) - (img.height * s) / 2;
                    ctx.drawImage(img, xPos, yPos, img.width * s, img.height * s);
                }
                ctx.restore();
            };

            // Draw Images
            drawCover(imgBefore, margin, yOffset, halfWidth, imageAreaHeight);
            drawCover(imgAfter, margin + halfWidth + gap, yOffset, halfWidth, imageAreaHeight, alignment);

            // --- STYLING & TEXT (CLEAN MODE) ---

            // Header
            ctx.textAlign = "center";

            if (logo) {
                const logoImg = await loadImage(logo);
                // Draw logo larger
                const logoH = 120; // Increased size
                const logoW = logoImg.width * (logoH / logoImg.height);
                ctx.drawImage(logoImg, width / 2 - logoW / 2, 30, logoW, logoH); // Moved up
            } else {
                ctx.font = "bold 60px Inter, sans-serif";
                ctx.fillStyle = "#000000";
                ctx.fillText("EVOLUÇÃO", width / 2, 80); // Moved up
                ctx.fillStyle = accentColor;
                ctx.fillRect(width / 2 - 50, 100, 100, 6);
            }

            // Labels (Clean, minimal)
            // Increased font size from 24px to 40px
            ctx.font = "bold 40px Inter, sans-serif";
            const labelY = yOffset - 20; // Adjusted offset

            ctx.fillStyle = "#9ca3af"; // Gray 400
            ctx.fillText("ANTES", margin + halfWidth / 2, labelY);

            ctx.fillStyle = accentColor;
            ctx.fillText("DEPOIS", margin + halfWidth + gap + halfWidth / 2, labelY);

            // Footer / Stats
            const footerY = yOffset + imageAreaHeight + 40;

            // Weight Diff - BIG
            if (weightDiff) {
                const val = isWeightLoss ? `${weightDiff}kg` : `+${weightDiff}kg`;

                ctx.font = "900 120px Inter, sans-serif";
                ctx.fillStyle = accentColor;
                ctx.fillText(val, width / 2, footerY + 90);

                ctx.font = "500 30px Inter, sans-serif";
                ctx.fillStyle = "#6b7280"; // Gray 500
                ctx.fillText("ELIMINADOS", width / 2, footerY + 140);
            }

            // Custom Footer Text (replaces "Days" if present, or adds below)
            if (footerText) {
                ctx.font = "bold 40px Inter, sans-serif";
                ctx.fillStyle = "#000000";
                // Wrap text if needed or just draw centered
                ctx.fillText(footerText, width / 2, footerY + 220);
            } else if (daysElapsed > 0) {
                // Fallback to days if no custom text
                const msg = `${daysElapsed} DIAS DE FOCO`;
                ctx.font = "bold 30px Inter, sans-serif";
                ctx.fillStyle = "#000000";
                ctx.fillText(msg, width / 2, footerY + 220);
            }

            // Individual Weights - Increased size
            ctx.font = "bold 40px Inter, sans-serif"; // Increased from 30px
            ctx.fillStyle = "#ffffff"; // White for contrast on image mostly
            ctx.shadowColor = "rgba(0,0,0,0.5)";
            ctx.shadowBlur = 4;

            // Draw weights - Positioning slightly raised to be essentially "on top" of bottom area or just clear
            // Actually, let's keep them below the images but larger.
            // Reverting shadow if outside image. The previous code had them outside image area.
            ctx.shadowColor = "transparent";
            ctx.fillStyle = "#374151"; // Gray 700

            ctx.textAlign = "left";
            ctx.fillText(`${beforeData.weight}kg`, margin + 20, yOffset + imageAreaHeight + 50); // Moved down slightly

            if (currentWeight) {
                ctx.textAlign = "right";
                ctx.fillText(`${currentWeight}kg`, width - margin - 20, yOffset + imageAreaHeight + 50);
            }

            const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
            const link = document.createElement("a");
            link.download = `evolucao-${Date.now()}.jpg`;
            link.href = dataUrl;
            link.click();

        } catch (e) {
            console.error(e);
            alert("Erro ao gerar imagem");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="w-full max-w-6xl mx-auto pb-20 animate-in fade-in transition-all">
            <canvas ref={canvasRef} className="hidden" />

            {/* Header / Mode Switcher */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 px-4 gap-4 w-full">
                <h2 className="text-2xl font-bold whitespace-nowrap">Editor Final</h2>

                <div className="bg-white rounded-full p-1 shadow-sm border border-gray-200 flex w-full sm:w-auto justify-center">
                    <button
                        onClick={() => setMode("align")}
                        className={`flex-1 sm:flex-none px-5 py-2 rounded-full text-sm font-semibold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${mode === 'align' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        <Move className="w-4 h-4" /> <span className="hidden xs:inline">Ajustar</span>
                    </button>
                    <button
                        onClick={() => setMode("style")}
                        className={`flex-1 sm:flex-none px-5 py-2 rounded-full text-sm font-semibold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${mode === 'style' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        <Palette className="w-4 h-4" /> <span className="hidden xs:inline">Estilo</span>
                    </button>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 items-start">

                {/* Preview Container */}
                <div className="w-full flex-1 flex justify-center bg-gray-50 rounded-3xl p-6 border border-gray-100 shadow-inner order-1 lg:order-1">

                    {/* The Card */}
                    <div
                        ref={containerRef}
                        className="relative w-full max-w-[500px] aspect-[4/5] bg-white rounded-[40px] shadow-2xl overflow-hidden ring-4 ring-white flex flex-col"
                    >
                        {/* Header Area */}
                        <div className="h-[15%] flex flex-col items-center justify-center pt-4">
                            {logo ? (
                                <img src={logo} alt="Logo" className="h-14 object-contain" />
                            ) : (
                                <div className="text-2xl font-black tracking-tight flex flex-col items-center">
                                    EVOLUÇÃO
                                    <div className="w-12 h-1 bg-[var(--accent)] mt-1 rounded-full" style={{ backgroundColor: accentColor }} />
                                </div>
                            )}
                        </div>

                        {/* Images Layer */}
                        <div className="h-[60%] px-4 flex gap-2">
                            {/* Before */}
                            <div className="flex-1 rounded-2xl overflow-hidden relative bg-gray-100">
                                <img src={beforeImage} alt="Before state" className="w-full h-full object-cover" />
                                <div className="absolute top-3 left-0 w-full text-center text-sm font-black text-white drop-shadow-md tracking-wider">ANTES</div>
                                <div className="absolute bottom-3 left-3 bg-white/90 px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm">{beforeData.weight}kg</div>
                            </div>

                            {/* After - INTERACTIVE */}
                            <div
                                className={`flex-1 rounded-2xl overflow-hidden relative bg-gray-100 ${mode === 'align' ? 'cursor-move ring-2 ring-[var(--accent)] ring-offset-2' : ''}`}
                                style={{ '--accent': accentColor } as React.CSSProperties}
                                onMouseDown={handleMouseDown}
                                onTouchStart={handleMouseDown}
                                onMouseMove={handleMouseMove}
                                onTouchMove={handleMouseMove}
                                onMouseUp={handleMouseUp}
                                onTouchEnd={handleMouseUp}
                                onMouseLeave={handleMouseUp}
                            >
                                <div
                                    className="w-full h-full"
                                    style={{
                                        transform: `translate(${alignment.x}px, ${alignment.y}px) scale(${alignment.scale})`,
                                        transition: isDragging ? 'none' : 'transform 0.1s ease-out'
                                    }}
                                >
                                    <img src={afterImage} alt="After state" className="w-full h-full object-cover pointer-events-none" />
                                </div>

                                <div className="absolute top-3 left-0 w-full text-center text-sm font-black text-white drop-shadow-md tracking-wider pointer-events-none">DEPOIS</div>
                                {currentWeight && <div className="absolute bottom-3 right-3 bg-[var(--accent)] text-white px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm pointer-events-none" style={{ backgroundColor: accentColor }}>{currentWeight}kg</div>}

                                {/* Overlay Hint when aligning */}
                                {mode === 'align' && (
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/10">
                                        <Move className="w-8 h-8 text-white opacity-50" />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer Stats */}
                        <div className="h-[25%] flex flex-col items-center justify-center relative p-4">
                            {weightDiff && (
                                <div className="text-center">
                                    <h3 className="text-6xl font-black tracking-tighter" style={{ color: accentColor }}>
                                        {isWeightLoss ? "" : "+"}{weightDiff}<span className="text-2xl text-gray-400 font-bold ml-1">kg</span>
                                    </h3>
                                    <p className="text-xs font-bold text-gray-400 tracking-widest uppercase mt-1">Eliminados</p>
                                </div>
                            )}

                            {/* Footer Text or Days */}
                            <div className="mt-4 flex items-center gap-2 justify-center w-full px-4">
                                {footerText ? (
                                    <span className="text-lg font-bold text-black text-center break-words leading-tight">{footerText}</span>
                                ) : (daysElapsed > 0 && (
                                    <div className="flex items-center gap-2 px-4 py-1.5 bg-gray-100 rounded-full">
                                        <Calendar className="w-3 h-3 text-gray-500" />
                                        <span className="text-xs font-bold text-gray-700">{daysElapsed} Dias de Foco</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>

                {/* Controls Sidebar */}
                <div className="w-full lg:w-96 flex flex-col gap-6 order-2 lg:order-2">

                    {/* Conditional Controls based on Mode */}
                    {mode === 'align' ? (
                        <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 animate-in fade-in slide-in-from-right-4">
                            <h3 className="font-bold flex items-center gap-2 mb-6"><Move className="w-5 h-5 text-gray-400" /> Ajustes</h3>

                            <div className="space-y-6">
                                <div className="p-4 bg-blue-50 text-blue-800 rounded-xl text-sm mb-4 flex items-start gap-3">
                                    <div className="bg-blue-200 p-1 rounded-full"><Move className="w-3 h-3" /></div>
                                    Arraste a imagem da direita para posicionar.
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 block">Zoom</label>
                                    <div className="flex items-center gap-3">
                                        <button className="p-3 bg-gray-100 rounded-xl" onClick={() => setAlignment(prev => ({ ...prev, scale: Math.max(0.5, prev.scale - 0.1) }))}>
                                            <Minus className="w-5 h-5 text-gray-600" />
                                        </button>
                                        <input
                                            type="range"
                                            min="0.5"
                                            max="3"
                                            step="0.05"
                                            value={alignment.scale}
                                            onChange={(e) => setAlignment(prev => ({ ...prev, scale: Number(e.target.value) }))}
                                            className="flex-1 accent-black h-4 bg-gray-200 rounded-full appearance-none touch-none"
                                        />
                                        <button className="p-3 bg-gray-100 rounded-xl" onClick={() => setAlignment(prev => ({ ...prev, scale: Math.min(3, prev.scale + 0.1) }))}>
                                            <Plus className="w-5 h-5 text-gray-600" />
                                        </button>
                                    </div>
                                </div>

                                <button onClick={() => setMode('style')} className="w-full py-4 bg-black text-white rounded-xl font-bold mt-4 text-lg">
                                    Pronto, Personalizar <ArrowRight className="w-5 h-5 inline ml-2" />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 animate-in fade-in slide-in-from-right-4">
                            <h3 className="font-bold flex items-center gap-2 mb-6"><Palette className="w-5 h-5 text-gray-400" /> Personalização</h3>

                            <div className="space-y-6">
                                {/* Weight Input */}
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Peso Atual (kg)</label>
                                    <input
                                        type="number"
                                        placeholder="0.0"
                                        value={currentWeight}
                                        onChange={(e) => setCurrentWeight(e.target.value)}
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl font-bold text-xl outline-none focus:ring-2 focus:ring-black text-base"
                                    />
                                </div>

                                {/* Footer Text Input */}
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Frase do Rodapé (Opcional)</label>
                                    <input
                                        type="text"
                                        placeholder={daysElapsed > 0 ? `${daysElapsed} Dias de Foco` : "Sua frase aqui..."}
                                        value={footerText}
                                        onChange={(e) => setFooterText(e.target.value)}
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl font-medium outline-none focus:ring-2 focus:ring-black text-base"
                                        maxLength={30}
                                    />
                                    <p className="text-xs text-gray-400 mt-1 text-right">{footerText.length}/30</p>
                                </div>

                                {/* Colors */}
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 block">Cor Destaque</label>
                                    <div className="flex gap-3 flex-wrap">
                                        {["#22c55e", "#3b82f6", "#ef4444", "#f59e0b", "#ec4899", "#8b5cf6", "#06b6d4"].map(color => (
                                            <button
                                                key={color}
                                                onClick={() => setAccentColor(color)}
                                                className={`w-12 h-12 rounded-full border-2 transition-all ${accentColor === color ? 'border-black scale-110 shadow-md' : 'border-transparent hover:scale-105'}`}
                                                style={{ backgroundColor: color }}
                                            >
                                                {accentColor === color && <Check className="w-6 h-6 text-white mx-auto" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Logo */}
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Logo</label>
                                    <button onClick={() => document.getElementById('logo-file')?.click()} className="w-full py-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 font-medium hover:border-black hover:text-black transition-colors flex items-center justify-center gap-2">
                                        <Share2 className="w-5 h-5" />
                                        {logo ? "Trocar Imagem" : "Adicionar PNG"}
                                    </button>
                                    <input id="logo-file" type="file" accept="image/*" className="hidden" onChange={(e) => {
                                        if (e.target.files?.[0]) setLogo(URL.createObjectURL(e.target.files[0]));
                                    }} />
                                </div>
                            </div>
                        </div>
                    )}

                    <button
                        onClick={handleDownload}
                        disabled={isGenerating}
                        className="w-full py-5 bg-[var(--accent)] text-white font-black text-xl rounded-2xl shadow-xl shadow-[var(--accent)]/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                        style={{ backgroundColor: accentColor, '--accent': accentColor } as React.CSSProperties}
                    >
                        {isGenerating ? "Gerando..." : <>
                            <Download className="w-6 h-6" /> Baixar Imagem
                        </>}
                    </button>

                    <button onClick={onReset} className="text-gray-400 text-sm font-medium hover:text-red-500 transition-colors py-2">
                        Reiniciar Projeto
                    </button>

                </div>
            </div>
        </div>
    );
}
