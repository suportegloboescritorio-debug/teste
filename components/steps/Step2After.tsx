"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useRef, useEffect, useCallback } from "react";
import { Upload, RefreshCw, CheckCircle2 } from "lucide-react";

interface Step2AfterProps {
    onImageSelect: (image: string) => void;
    onNext: () => void;
}

export default function Step2After({ onImageSelect, onNext }: Step2AfterProps) {
    const [mode, setMode] = useState<"upload" | "camera">("upload");
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    // Helper to stop tracks
    const stopTracks = (s: MediaStream | null) => {
        s?.getTracks().forEach((track) => track.stop());
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (stream) stopTracks(stream);
        };
    }, [stream]); // Depends on stream to clean it up when it changes or unmounts

    const startCamera = useCallback(async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "environment" },
            });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error("Camera error:", err);
            alert("Erro ao acessar câmera. Tente usar o upload.");
        }
    }, []);

    const stopCamera = useCallback(() => {
        if (stream) {
            stopTracks(stream);
            setStream(null);
        }
    }, [stream]);

    // Activate camera when switching to camera mode
    useEffect(() => {
        let mounted = true;



        // Simpler approach that usually works:
        if (mode === "camera" && !preview) {
            // We need to avoid the synchronous setState warning.
            // Wrapping in an async IIFE inside effect is the standard fix.
            (async () => {
                if (mounted) await startCamera();
            })();
        } else {
            // We can call stopCamera here directly if it doesn't cause loop.
            // stopCamera changes stream, which is a dependency?
            // If stopCamera changes stream, and effect depends on stopCamera (which depends on stream), we loop.
            // We should NOT have stopCamera in dependency if it changes logic.
            // Let's rely on checking if stream exists.
            if (stream) {
                stopTracks(stream);
                setStream(null);
            }
        }

        return () => { mounted = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mode, preview]); // Removing other deps to avoid loops

    const handleCapture = () => {
        if (videoRef.current) {
            const canvas = document.createElement("canvas");
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext("2d");
            if (ctx) {
                ctx.drawImage(videoRef.current, 0, 0);
                const image = canvas.toDataURL("image/jpeg");
                setPreview(image);
                onImageSelect(image);
                stopCamera();
            }
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                const result = ev.target?.result as string;
                setPreview(result);
                onImageSelect(result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRetake = () => {
        setPreview(null);
        if (mode === "camera") setStream(null); // Will trigger startCamera effect
    };

    return (
        <div className="w-full max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-2 text-black">Foto do Depois</h2>
                <p className="text-gray-500">Capture ou envie a foto atual.</p>
            </div>

            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                <div className="relative aspect-[3/4] bg-gray-100">
                    {preview ? (
                        <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                    ) : mode === "camera" ? (
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <Upload className="w-16 h-16 opacity-20" />
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className="p-6 bg-white">
                    {!preview ? (
                        <div className="flex flex-col gap-4">
                            {mode === "camera" ? (
                                <button
                                    onClick={handleCapture}
                                    className="w-full py-4 bg-black text-white rounded-2xl font-bold text-lg hover:bg-gray-900 transition-colors flex items-center justify-center gap-2"
                                >
                                    <div className="w-4 h-4 rounded-full bg-red-500 animate-pulse" />
                                    Capturar Agora
                                </button>
                            ) : (
                                <div className="relative">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileUpload}
                                        className="hidden"
                                        id="upload-after"
                                    />
                                    <label
                                        htmlFor="upload-after"
                                        className="w-full py-4 bg-black text-white rounded-2xl font-bold text-lg hover:bg-gray-900 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <Upload className="w-5 h-5" />
                                        Escolher da Galeria
                                    </label>
                                </div>
                            )}

                            <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 mt-2">
                                <button
                                    onClick={() => setMode("camera")}
                                    className={`flex-1 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${mode === 'camera' ? 'bg-gray-100 text-black' : 'text-gray-400 hover:bg-gray-50'}`}
                                >
                                    Usar Câmera
                                </button>
                                <button
                                    onClick={() => setMode("upload")}
                                    className={`flex-1 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${mode === 'upload' ? 'bg-gray-100 text-black' : 'text-gray-400 hover:bg-gray-50'}`}
                                >
                                    Fazer Upload
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4">
                            <button
                                onClick={onNext}
                                className="w-full py-4 bg-[var(--accent)] text-white rounded-2xl font-bold text-lg hover:brightness-110 transition-colors flex items-center justify-center gap-2 shadow-lg hover:shadow-green-500/20"
                            >
                                <CheckCircle2 className="w-6 h-6" />
                                Confirmar e Editar
                            </button>
                            <button
                                onClick={handleRetake}
                                className="w-full py-3 text-gray-400 font-medium hover:text-black transition-colors flex items-center justify-center gap-2"
                            >
                                <RefreshCw className="w-4 h-4" />
                                Tirar Outra
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
