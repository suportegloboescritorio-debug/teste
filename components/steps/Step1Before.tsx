"use client";
/* eslint-disable @next/next/no-img-element */

import { Upload, Calendar, Scale } from "lucide-react";
import { useState, useRef } from "react";

interface Step1BeforeProps {
    onNext: (data: { image: string; date: string; weight: string }) => void;
}

export default function Step1Before({ onNext }: Step1BeforeProps) {
    const [image, setImage] = useState<string | null>(null);
    const [date, setDate] = useState("");
    const [weight, setWeight] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setImage(url);
        }
    };

    const handleContinue = () => {
        if (image && date && weight) {
            onNext({ image, date, weight });
        }
    };

    return (
        <div className="w-full max-w-md flex flex-col gap-6 animate-in fade-in slide-in-from-right-8 duration-300">
            <div className="text-center">
                <h2 className="text-xl font-semibold mb-1">Passo 1: Foto do &quot;Antes&quot;</h2>
                <p className="text-sm text-gray-400">Carregue a foto antiga e os dados.</p>
            </div>

            {/* Image Upload Area */}
            <div
                className={`relative aspect-[3/4] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden group
          ${image ? "border-[var(--accent)] bg-black" : "border-gray-700 bg-gray-900/50 hover:border-[var(--accent)]"}`}
                onClick={() => fileInputRef.current?.click()}
            >
                {image ? (
                    <>
                        <img src={image} alt="Before" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <span className="text-white font-medium">Trocar foto</span>
                        </div>
                    </>
                ) : (
                    <>
                        <Upload className="w-12 h-12 text-gray-500 mb-2 group-hover:text-[var(--accent)] transition-colors" />
                        <span className="text-sm text-gray-400">Toque para selecionar</span>
                    </>
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                />
            </div>

            {/* Inputs */}
            <div className="space-y-4">
                <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full bg-gray-900 border border-gray-700 rounded-xl py-3 pl-10 pr-4 text-white text-base focus:outline-none focus:border-[var(--accent)] placeholder-gray-500"
                        placeholder="Data da foto"
                    />
                </div>
                <div className="relative">
                    <Scale className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="number"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="w-full bg-gray-900 border border-gray-700 rounded-xl py-3 pl-10 pr-4 text-white text-base focus:outline-none focus:border-[var(--accent)] placeholder-gray-500"
                        placeholder="Peso (kg)"
                        step="0.1"
                    />
                </div>
            </div>

            <button
                onClick={handleContinue}
                disabled={!image || !date || !weight}
                className="w-full py-4 text-black font-bold bg-[var(--accent)] rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_20px_var(--accent)] transition-all active:scale-[0.98] text-lg"
            >
                Continuar para o &quot;Depois&quot;
            </button>
        </div>
    );
}
