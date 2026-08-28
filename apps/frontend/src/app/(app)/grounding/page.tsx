'use client';
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { Shield, Eye, Ear, Hand, Wind, Utensils, CheckCircle, PhoneCall, ExternalLink, Heart } from 'lucide-react';

import { useAuthStore } from '../../../stores/authStore';

interface Resource {
  name: string;
  contact: string;
  description: string;
  url: string;
}

export default function GroundingPage() {
  const token = useAuthStore(state => state.token);
  const [activeStep, setActiveStep] = useState(0);
  const [resources, setResources] = useState<Resource[]>([]);
  const [inputs, setInputs] = useState<Record<number, string[]>>({
    0: ['', '', '', '', ''],
    1: ['', '', '', ''],
    2: ['', '', ''],
    3: ['', ''],
    4: ['']
  });

  const steps = [
    { title: '5 Things You Can SEE', icon: Eye, count: 5, prompt: 'Notice 5 distinct objects around you. Look at their color, texture, or shape.', color: 'text-sage-700 bg-sage-100' },
    { title: '4 Things You Can TOUCH', icon: Hand, count: 4, prompt: 'Feel 4 physical surfaces. Your clothing, the chair, the cool air, or your hands.', color: 'text-eucalyptus bg-sage-50' },
    { title: '3 Things You Can HEAR', icon: Ear, count: 3, prompt: 'Listen closely for 3 ambient sounds. The hum of a fan, distant birds, or your breath.', color: 'text-sage-800 bg-sage-100' },
    { title: '2 Things You Can SMELL', icon: Wind, count: 2, prompt: 'Identify 2 scents around you, or recall 2 comforting scents that bring ease.', color: 'text-amber-700 bg-amber-50' },
    { title: '1 Thing You Can TASTE', icon: Utensils, count: 1, prompt: 'Notice 1 taste in your mouth, or take a slow sip of water.', color: 'text-sage-900 bg-sage-100' }
  ];

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/v1/safety/resources');
        const data = await res.json();
        if (res.ok) setResources(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchResources();
  }, []);

  const handleInputChange = (stepIdx: number, itemIdx: number, val: string) => {
    setInputs(prev => {
      const updated = { ...prev };
      const currentList = [...updated[stepIdx]];
      currentList[itemIdx] = val;
      updated[stepIdx] = currentList;
      return updated;
    });
  };

  const currentStepInfo = steps[activeStep];
  const StepIcon = currentStepInfo.icon;

  return (
    <div className="space-y-8 flex-1 flex flex-col justify-between">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-light flex items-center gap-2 text-sage-950">
          <Shield className="w-6 h-6 text-sage-600" />
          Sensory Grounding & Safety Room
        </h2>
        <p className="text-xs text-sage-700 font-light mt-1">
          A gentle 5-4-3-2-1 sensory exercise to anchor your awareness when feeling overwhelmed or anxious.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 flex-1">
        {/* Grounding Exercise Card */}
        <GlassCard className="md:col-span-2 flex flex-col justify-between p-8 space-y-6 border-sage-200/80 bg-white/85 shadow-sm">
          <div className="flex justify-between items-center border-b border-sage-200/50 pb-4">
            <div className="flex items-center space-x-3">
              <div className={`p-2.5 rounded-2xl border border-sage-200 ${currentStepInfo.color}`}>
                <StepIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-sage-950">{currentStepInfo.title}</h3>
                <p className="text-xs text-sage-700 font-light">{currentStepInfo.prompt}</p>
              </div>
            </div>
            <span className="text-xs text-sage-800 bg-sage-100 px-3 py-1 rounded-full border border-sage-200 font-normal">
              Step {activeStep + 1} of 5
            </span>
          </div>

          {/* Form Inputs for active step */}
          <div className="space-y-3 flex-1 overflow-y-auto">
            {inputs[activeStep].map((val, idx) => (
              <div key={idx} className="flex items-center space-x-3">
                <span className="text-xs font-light text-sage-500 w-4">{idx + 1}.</span>
                <input
                  type="text"
                  value={val}
                  onChange={(e) => handleInputChange(activeStep, idx, e.target.value)}
                  placeholder={`Observation ${idx + 1}...`}
                  className="w-full glass-input px-4 py-3 rounded-2xl text-sm font-light text-sage-900 placeholder:text-sage-400"
                />
              </div>
            ))}
          </div>

          {/* Step Navigation Controls */}
          <div className="flex justify-between items-center border-t border-sage-200/50 pt-4">
            <button
              onClick={() => setActiveStep(prev => Math.max(0, prev - 1))}
              disabled={activeStep === 0}
              className="px-5 py-2.5 rounded-2xl glass text-xs font-light text-sage-700 hover:bg-sage-50 disabled:opacity-40"
            >
              Previous
            </button>

            {activeStep < 4 ? (
              <button
                onClick={() => setActiveStep(prev => Math.min(4, prev + 1))}
                className="px-6 py-2.5 rounded-2xl bg-sage-600 hover:bg-sage-700 text-white text-xs font-medium tracking-wide transition-all shadow-md shadow-sage-600/20"
              >
                Next Step →
              </button>
            ) : (
              <div className="flex items-center space-x-2 text-sage-700 text-xs font-medium">
                <CheckCircle className="w-4 h-4 text-sage-600" />
                <span>Grounding Cycle Complete</span>
              </div>
            )}
          </div>
        </GlassCard>

        {/* Emergency Resources Banner Card */}
        <GlassCard className="flex flex-col justify-between space-y-4 p-6 border-sage-200/80 bg-white/85 shadow-sm">
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-rose-700">
              <PhoneCall className="w-5 h-5 text-rose-600" />
              <h3 className="text-base font-medium text-sage-950">Immediate Support</h3>
            </div>
            <p className="text-xs text-sage-700 font-light leading-relaxed">
              If you are experiencing severe distress or crisis, human compassionate support is available 24/7.
            </p>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[50vh] pr-1">
            {resources.map((res, i) => (
              <div key={i} className="p-3.5 rounded-2xl glass border border-sage-200/70 space-y-1.5 bg-white/70">
                <div className="flex justify-between items-center text-xs font-medium text-sage-900">
                  <span>{res.name}</span>
                  <a href={res.url} target="_blank" rel="noreferrer" className="text-sage-600 hover:underline">
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="text-xs text-sage-800 font-mono bg-sage-100 px-2 py-0.5 rounded inline-block border border-sage-200">
                  {res.contact}
                </div>
                <p className="text-[11px] text-sage-700 font-light leading-snug">
                  {res.description}
                </p>
              </div>
            ))}
          </div>

          <div className="text-[11px] text-sage-600 font-light pt-2 border-t border-sage-200/50 flex items-center gap-1">
            <Heart className="w-3 h-3 text-sage-600" /> You are worthy of calm, safety, and care.
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
