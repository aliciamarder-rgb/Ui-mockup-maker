"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface GeminiOverlayProps {
  isVisible: boolean;
  mode: "overlay" | "live";
}

export default function GeminiOverlay({ isVisible, mode }: GeminiOverlayProps) {
  const isLive = mode === "live";
  
  return (
    <>
      <AnimatePresence mode="wait">
        {isVisible && (
          <motion.div
            key={mode}
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute inset-x-0 bottom-6 z-[110] flex flex-col items-center pointer-events-none px-4"
          >
            {isLive ? (
              /* --- PIXEL 9 GEMINI BAR (Screenshot 1) --- */
              <div className="relative flex flex-col items-center w-full max-w-[360px]">
                {/* Massive Vibrant Purple Glow */}
                <motion.div 
                  className="absolute inset-0 -inset-y-4 rounded-full opacity-80"
                  style={{
                    background: "linear-gradient(90deg, #6366F1, #8B5CF6, #D946EF)",
                    filter: "blur(25px)"
                  }}
                  animate={{ 
                    scale: [1, 1.05, 1],
                    opacity: [0.6, 0.9, 0.6]
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                />
                
                {/* The Jet Black Bar */}
                <div className="relative w-full h-[56px] bg-black rounded-full flex items-center px-5 shadow-2xl pointer-events-auto border border-white/10">
                  <div className="flex items-center gap-3 flex-1">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    <span className="text-gray-300 text-[15px] font-medium tracking-tight">Ask Gemini</span>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.34 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* --- PIXEL 9 GEMINI ADVANCED CARD (Screenshot 2) --- */
              <div className="w-full max-w-[380px] bg-[#1e1e20] rounded-[32px] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.7)] pointer-events-auto border border-white/5">
                {/* Header Row */}
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 text-red-400">
                      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /></svg>
                    </div>
                    <span className="text-gray-200 text-sm font-medium">Good morning</span>
                  </div>
                  <div className="text-gray-400">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                  </div>
                </div>

                {/* Main Message */}
                <h3 className="text-white text-[22px] font-normal leading-tight mb-8">
                  Type, talk, or share a photo to Gemini Advanced
                </h3>

                {/* Interaction Row */}
                <div className="flex items-center justify-between">
                  <div className="flex-1 flex justify-center">
                    <div className="bg-white rounded-full flex items-center px-6 py-3.5 gap-8 shadow-lg">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="black"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.34 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                    </div>
                  </div>
                  
                  <button className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white border border-white/10">
                    <div className="relative">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
                      </svg>
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-[#1e1e20]" />
                    </div>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
