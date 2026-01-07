"use client";

import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import Step1Before from "@/components/steps/Step1Before";
import Step2After from "@/components/steps/Step2After";
import Step3Editor from "@/components/steps/Step3Editor";

export default function Home() {
  const [step, setStep] = useState(0);

  // Data State
  const [beforeData, setBeforeData] = useState<{ image: string; date: string; weight: string } | null>(null);
  const [afterData, setAfterData] = useState<{ image: string } | null>(null);

  const nextStep = () => setStep((p) => p + 1);
  // const prevStep = () => setStep((p) => Math.max(0, p - 1));

  const reset = () => {
    setStep(0);
    setBeforeData(null);
    setAfterData(null);
  };

  const handleStep2 = (image: string) => {
    setAfterData({ image });
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-[var(--background)] text-[var(--foreground)] relative overflow-hidden transition-colors duration-500">
      {/* Background decoration - Simplified for Clean Theme */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none opacity-5">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-black rounded-full blur-[100px]"></div>
      </div>

      <div className="z-10 w-full max-w-4xl flex flex-col items-center gap-6">
        <header className="w-full flex items-center justify-center md:justify-start gap-2 py-6 px-6 md:absolute md:top-0 md:left-0 z-50">
          <Sparkles className="w-5 h-5 text-[var(--accent)]" />
          <span className="font-bold tracking-tight text-xl">ShapeCompare</span>
        </header>

        {step === 0 && (
          <div className="flex flex-col items-center gap-6 text-center animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-md mt-4 md:mt-20 px-4">
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-black leading-[1.1]">
              REVELE SUA <br />EVOLUÇÃO.
            </h1>
            <p className="text-gray-500 text-base md:text-lg">
              A ferramenta definitiva para consultores e alunos.
              Crie comparativos de &quot;Antes e Depois&quot; perfeitamente alinhados em segundos.
            </p>
            <button
              onClick={nextStep}
              className="mt-4 group relative inline-flex items-center justify-center gap-3 px-8 py-4 text-base font-bold text-white transition-all duration-300 bg-black rounded-full hover:shadow-lg hover:scale-105 active:scale-95"
            >
              Criar Novo Antes e Depois
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </button>

            <div className="mt-8 md:mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                <div className="text-[var(--accent)] font-bold mb-1">Upload</div>
                <div className="text-xs text-gray-500">Foto Antiga</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                <div className="text-[var(--accent)] font-bold mb-1">Ghost Mode</div>
                <div className="text-xs text-gray-500">Alinhamento Real</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                <div className="text-[var(--accent)] font-bold mb-1">Export</div>
                <div className="text-xs text-gray-500">Design Clean</div>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <Step1Before
            onNext={(data) => {
              setBeforeData(data);
              nextStep();
            }}
          />
        )}

        {step === 2 && (
          <Step2After
            onImageSelect={handleStep2}
            onNext={() => setStep(3)}
          />
        )}

        {step === 3 && beforeData && afterData && (
          <Step3Editor
            beforeImage={beforeData.image}
            afterImage={afterData.image}
            beforeData={{ date: beforeData.date, weight: beforeData.weight }}
            onReset={reset}
          />
        )}
      </div>
    </main>
  );
}
