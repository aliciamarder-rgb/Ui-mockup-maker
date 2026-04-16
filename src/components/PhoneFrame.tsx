"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GeminiOverlay from './GeminiOverlay';

export interface ChatMessage {
  id: string;
  text?: string;
  name?: string;
  gender?: 'male' | 'female' | 'other';
  sender: 'sent' | 'received';
  type?: 'text' | 'chip' | 'calendar' | 'map' | 'restaurant' | 'lift' | 'voice';
  status?: 'sent' | 'delivered' | 'read';
  timestamp?: string;
  showTimestamp?: boolean;
}

export interface UITheme {
  backgroundColor: string;
  sentBubbleColor: string;
  receivedBubbleColor: string;
  textColorSent: string;
  textColorReceived: string;
}

interface PhoneFrameProps {
  messages: ChatMessage[];
  isTyping: boolean;
  theme: UITheme;
  deviceType: 'pixel' | 'samsung';
  geminiMode?: 'none' | 'overlay' | 'live';
  templateType?: 'android-rcs' | 'gemini-android' | 'gemini-home' | 'gemini-chat' | 'gemini-live-full';
  backgroundImage?: string | null;
}

const getAvatar = (name: string | undefined, gender: string | undefined) => {
  const seed = (name || "anon").toLowerCase().trim();
  const numSeed = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const maleAvatars = ["https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=200&h=200&auto=format&fit=crop", "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&h=200&auto=format&fit=crop", "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&h=200&auto=format&fit=crop", "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&h=200&auto=format&fit=crop"];
  const femaleAvatars = ["https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&h=200&auto=format&fit=crop", "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&h=200&auto=format&fit=crop", "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&h=200&auto=format&fit=crop", "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200&h=200&auto=format&fit=crop"];
  if (gender === 'male') return maleAvatars[numSeed % maleAvatars.length];
  if (gender === 'female') return femaleAvatars[numSeed % femaleAvatars.length];
  return `https://i.pravatar.cc/300?u=${seed}`;
};

const AvatarImage = ({ src, alt, className }: { src: string; alt: string; className?: string }) => {
  const [error, setError] = React.useState(false);
  if (error) return <div className={`flex items-center justify-center bg-blue-100 text-blue-600 font-bold ${className}`}>{alt.charAt(0).toUpperCase() || '?'}</div>;
  return <img src={src} alt={alt} className={className} onError={() => setError(true)} />;
};

const AndroidIcons = {
  Cellular: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M2 22h16V6L2 22z" fillOpacity="0.3"/><path d="M2 22h12V10L2 22z"/></svg>,
  Wifi: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C7.3 3 3.1 5 0 8.1L12 21L24 8.1C20.9 5 16.7 3 12 3z"/></svg>,
  Battery: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z"/></svg>,
  Plus: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Mic: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>,
  Camera: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>,
  Gallery: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>,
  Smile: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>,
  GoogleCalendar: () => (
    <svg width="32" height="32" viewBox="0 0 192 192">
      <path fill="#4285F4" d="M168 48V36c0-6.6-5.4-12-12-12h-12V48h24z"/><path fill="#34A853" d="M48 168h12c6.6 0 12-5.4 12-12v-12H48v24z"/><path fill="#FBBC05" d="M144 168h12c6.6 0 12-5.4 12-12v-12h-24v24z"/><path fill="#EA4335" d="M48 24H36c-6.6 0-12 5.4-12 12v12h24V24z"/><path fill="#4285F4" d="M48 48h96v96H48z"/><path fill="#FFF" d="M74.5 114.4c-1.8 0-3.4-.4-4.8-1.2-1.4-.8-2.5-1.9-3.3-3.4-.8-1.5-1.2-3.2-1.2-5.1h6.8c0 1.2.3 2.2.9 3 .6.8 1.4 1.2 2.5 1.2 1.1 0 2-.4 2.6-1.1.6-.7.9-1.7.9-2.9 0-1.2-.3-2.2-.9-2.9-.6-.7-1.5-1.1-2.6-1.1h-2.1v-5.4h2.1c1 0 1.8-.3 2.4-1 .6-.7.9-1.5.9-2.6 0-1-.3-1.8-.8-2.4-.5-.6-1.3-.9-2.3-.9-1 0-1.8.3-2.3.9-.5.6-.8 1.4-.8 2.4h-6.6c0-1.8.4-3.4 1.2-4.8.8-1.4 1.9-2.5 3.3-3.3 1.4-.8 3-1.2 4.8-1.2 1.8 0 3.4.4 4.8 1.2 1.4.8 2.5 1.9 3.3 3.3.8 1.4 1.2 3 1.2 4.8 0 1.4-.3 2.6-.8 3.7-.5 1.1-1.3 2-2.3 2.7 1.2.6 2.2 1.5 2.9 2.7.7 1.2 1.1 2.6 1.1 4.2 0 1.9-.4 3.6-1.2 5.1-.8 1.5-1.9 2.6-3.3 3.4-1.4.8-3 1.2-4.8 1.2zM104.5 113.4V81.2h-9.4v-5.4h16.2v37.6h-6.8z"/>
    </svg>
  ),
};

export default function PhoneFrame({ 
  messages, 
  theme, 
  deviceType = 'pixel', 
  geminiMode = 'none', 
  templateType = 'android-rcs',
  backgroundImage = null
}: PhoneFrameProps) {
  const isSamsung = deviceType === 'samsung';
  const brandFont = isSamsung ? 'SamsungOne, sans-serif' : 'Product Sans, sans-serif';
  const textColor = theme.textColorReceived || '#1a1c1e';

  // 1. GEMINI HOME TEMPLATE
  if (templateType === 'gemini-home') {
    const mainTitle = messages[0]?.text || "Hi Kim, where should we start?";
    const chips = messages.length > 1 
      ? messages.slice(1, 6).map(m => m.text || "") 
      : ['🍌 Create image', 'Write anything', 'Create video', 'Build an idea', 'Deep Research'];

    return (
      <div className="relative w-[388px] h-[828px] border-[14px] border-black shadow-2xl overflow-hidden flex flex-col bg-[#f8f9ff]" style={{ fontFamily: brandFont, borderRadius: isSamsung ? '44px' : '40px' }}>
        {backgroundImage && <div className="absolute inset-0 z-0"><img src={backgroundImage} className="w-full h-full object-cover" alt="bg" /><div className="absolute inset-0 bg-black/10" /></div>}
        <div className="w-full h-10 flex justify-between items-center px-6 pt-1 z-50 shrink-0 text-gray-900 relative">
          <span className="text-[14px] font-medium" style={{ color: backgroundImage ? 'white' : 'black' }}>9:30</span>
          <div className="flex gap-2.5 items-center" style={{ color: backgroundImage ? 'white' : 'black' }}><AndroidIcons.Wifi /><AndroidIcons.Cellular /><AndroidIcons.Battery /></div>
        </div>
        <div className="flex items-center justify-between px-6 py-4 relative z-10">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: backgroundImage ? 'white' : 'black' }}><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          <span className="text-lg font-medium" style={{ color: backgroundImage ? 'white' : 'black' }}>Gemini</span>
          <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-200 shadow-sm"><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100" /></div>
        </div>
        <div className="flex-1 px-8 pt-12 flex flex-col gap-8 relative z-10">
          <div className="w-12 h-12"><svg viewBox="0 0 24 24" fill="none"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z" fill="url(#grad)"/><defs><linearGradient id="grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse"><stop stopColor="#4285F4"/><stop offset="0.5" stopColor="#9B72CB"/><stop offset="1" stopColor="#D96570"/></linearGradient></defs></svg></div>
          <h1 className="text-[42px] font-medium leading-[1.1]" style={{ color: backgroundImage ? 'white' : 'black' }}>{mainTitle}</h1>
          <div className="flex flex-col gap-3 items-start">
            {chips.map((txt, i) => (
              <div key={i} className="bg-white/90 backdrop-blur-sm border border-gray-200 px-5 py-2.5 rounded-full text-[15px] font-medium text-gray-700 shadow-sm">{txt}</div>
            ))}
          </div>
        </div>
        <div className="p-4 pb-8 relative z-10"><div className="bg-white/90 backdrop-blur-sm rounded-[32px] p-4 border border-gray-200 shadow-sm flex flex-col gap-4">
          <span className="text-gray-400 px-2">Ask Gemini</span>
          <div className="flex items-center justify-between"><div className="flex gap-4 px-2"><AndroidIcons.Plus /><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12h20M12 2v20"/></svg></div><div className="flex items-center gap-4"><div className="bg-gray-100 px-4 py-1.5 rounded-full text-sm font-medium text-gray-900">Thinking</div><AndroidIcons.Mic /><div className="w-10 h-10 rounded-full bg-[#f0f4f9] flex items-center justify-center text-gray-600"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z"/></svg></div></div></div>
        </div></div>
        <GeminiOverlay isVisible={geminiMode !== 'none'} mode={geminiMode === 'live' ? 'live' : 'overlay'} />
      </div>
    );
  }

  // 2. GEMINI LIVE FULL TEMPLATE
  if (templateType === 'gemini-live-full') {
    return (
      <div className="relative w-[388px] h-[828px] border-[14px] border-black shadow-2xl overflow-hidden flex flex-col bg-black" style={{ borderRadius: isSamsung ? '44px' : '40px' }}>
        {backgroundImage && <div className="absolute inset-0 z-0 opacity-60"><img src={backgroundImage} className="w-full h-full object-cover" alt="bg" /></div>}
        <div className="w-full h-10 flex justify-between items-center px-6 pt-1 text-white opacity-80 relative z-10"><span className="text-[14px] font-medium">9:30</span><div className="flex gap-2.5 items-center"><AndroidIcons.Wifi /><AndroidIcons.Cellular /><AndroidIcons.Battery /></div></div>
        <div className="flex justify-center mt-12 items-center gap-2 text-white/80 relative z-10"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z"/></svg><span className="text-xs font-bold uppercase tracking-widest">Live</span></div>
        <div className="flex-1 flex flex-col items-center justify-end pb-24 relative z-10">
          <motion.div className="w-[300px] h-[300px] rounded-full" style={{ background: 'radial-gradient(circle, #4285F4 0%, transparent 70%)', filter: 'blur(40px)', opacity: 0.4 }} animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }} transition={{ duration: 4, repeat: Infinity }} />
        </div>
        <div className="p-8 flex justify-between items-center relative z-10"><button className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-white"><AndroidIcons.Camera /></button><button className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-white"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M12 2v14m-4-4l4 4 4-4"/></svg></button><button className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-white"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button><button className="w-14 h-14 rounded-full bg-red-500 flex items-center justify-center text-white"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>
        <GeminiOverlay isVisible={geminiMode !== 'none'} mode={geminiMode === 'live' ? 'live' : 'overlay'} />
      </div>
    );
  }

  // 3. GEMINI CHAT TEMPLATE
  if (templateType === 'gemini-chat') {
    const mainTitle = messages[0]?.text || "Hi Kim, where should we start?";
    const cardText = messages[1]?.text || "Quiz me on DNA replication";
    return (
      <div className="relative w-[388px] h-[828px] border-[14px] border-black shadow-2xl overflow-hidden flex flex-col bg-[#f8f9ff]" style={{ fontFamily: brandFont, borderRadius: isSamsung ? '44px' : '40px' }}>
        {backgroundImage && <div className="absolute inset-0 z-0"><img src={backgroundImage} className="w-full h-full object-cover" alt="bg" /><div className="absolute inset-0 bg-black/10" /></div>}
        <div className="w-full h-10 flex justify-between items-center px-6 pt-1 z-50 shrink-0 relative">
          <span className="text-[14px] font-medium" style={{ color: backgroundImage ? 'white' : 'black' }}>9:30</span><div className="flex gap-2.5 items-center" style={{ color: backgroundImage ? 'white' : 'black' }}><AndroidIcons.Wifi /><AndroidIcons.Cellular /><AndroidIcons.Battery /></div>
        </div>
        <div className="flex items-center justify-between px-6 py-4 relative z-10">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: backgroundImage ? 'white' : 'black' }}><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          <span className="text-lg font-medium" style={{ color: backgroundImage ? 'white' : 'black' }}>Gemini</span>
          <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-200 shadow-sm"><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100" /></div>
        </div>
        <div className="flex-1 px-8 pt-8 flex flex-col gap-6 relative z-10">
          <div className="w-10 h-10"><svg viewBox="0 0 24 24" fill="none"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z" fill="url(#gc)"/><defs><linearGradient id="gc" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse"><stop stopColor="#4285F4"/><stop offset="0.5" stopColor="#9B72CB"/><stop offset="1" stopColor="#D96570"/></linearGradient></defs></svg></div>
          <h1 className="text-[36px] font-medium leading-[1.1]" style={{ color: backgroundImage ? 'white' : 'black' }}>{mainTitle}</h1>
          <div className="bg-white/90 backdrop-blur-sm rounded-[28px] p-5 border border-gray-200 shadow-sm flex flex-col gap-4 mt-4">
             <div className="flex justify-between items-start">
                <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden"><img src="https://images.unsplash.com/photo-1530026405186-ed1f139313f8?q=80&w=200" className="w-full h-full object-cover" /></div>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
             </div>
             <div className="text-[20px] font-normal text-gray-900 leading-snug">{cardText}</div>
          </div>
        </div>
        <div className="p-4 pb-8 relative z-10"><div className="bg-white/90 backdrop-blur-sm rounded-full px-6 py-4 flex items-center justify-between border border-gray-200/50 shadow-sm">
          <div className="flex items-center gap-4"><AndroidIcons.Plus /><AndroidIcons.Gallery /></div>
          <div className="flex items-center gap-4"><div className="bg-gray-100 px-4 py-1.5 rounded-full text-sm font-medium text-gray-900">Thinking</div><AndroidIcons.Mic /><div className="w-10 h-10 rounded-full bg-black flex items-center justify-center text-white shadow-lg"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M5 12l5 5L20 7"/></svg></div></div>
        </div></div>
        <GeminiOverlay isVisible={geminiMode !== 'none'} mode={geminiMode === 'live' ? 'live' : 'overlay'} />
      </div>
    );
  }

  // 4. STANDARD RCS TEMPLATE
  return (
    <div className="relative w-[388px] h-[828px] border-[14px] border-black shadow-2xl overflow-hidden flex flex-col" style={{ fontFamily: brandFont, backgroundColor: theme.backgroundColor, borderRadius: isSamsung ? '44px' : '40px' }}>
      {backgroundImage && <div className="absolute inset-0 z-0"><img src={backgroundImage} className="w-full h-full object-cover" alt="bg" /></div>}
      <div className="w-full h-10 flex justify-between items-center px-6 pt-1 z-50 shrink-0 relative" style={{ color: backgroundImage ? 'white' : theme.textColorReceived }}><span className="text-[14px] font-medium">9:30</span><div className="flex gap-2.5 items-center"><AndroidIcons.Wifi /><AndroidIcons.Cellular /><AndroidIcons.Battery /></div></div>
      <div className="flex items-center justify-between px-4 pt-2 pb-4 shrink-0 z-20 border-b border-gray-200/50 relative" style={{ color: backgroundImage ? 'white' : theme.textColorReceived }}>
        <div className="flex items-center gap-3">
          <button className="w-8 h-8 flex items-center justify-center rounded-full"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg></button>
          <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-gray-200 border border-gray-100 shadow-sm"><AvatarImage src={getAvatar('Liam', 'male')} alt="Liam" className="w-full h-full object-cover" /></div>
          <div className="flex flex-col"><span className="text-[18px] font-medium tracking-tight">Liam</span></div>
        </div>
        <div className="flex items-center gap-5 pr-2"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg></div>
      </div>
      <div className="flex-1 px-4 overflow-y-auto flex flex-col justify-start space-y-4 pt-6 pb-2 z-10 relative">
        <AnimatePresence>{messages.map((msg) => {
          const isSent = msg.sender === 'sent';
          return (
            <motion.div key={msg.id} initial={{ opacity: 0, scale: 0.9, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} className={`flex w-full ${isSent ? 'justify-end' : 'justify-start'} items-end gap-2`}>
              {!isSent && <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-gray-200 mb-1 border border-gray-100 shadow-sm"><AvatarImage src={getAvatar(msg.name, msg.gender)} alt={msg.name || 'User'} className="w-full h-full object-cover" /></div>}
              <div className={`flex flex-col ${isSent ? 'items-end' : 'items-start'} max-w-[85%]`}>
                {['chip', 'calendar', 'map', 'restaurant', 'lift'].includes(msg.type || '') ? (
                  <div className="bg-white/90 backdrop-blur-sm border border-gray-300 px-[16px] py-[8px] shadow-sm flex items-center gap-3 rounded-full text-[#444746]">{msg.type === 'calendar' && <div className="w-6 h-6"><AndroidIcons.GoogleCalendar /></div>}{msg.text}</div>
                ) : (
                  <div className={`px-[18px] py-[12px] text-[16px] shadow-sm backdrop-blur-sm ${isSent ? 'rounded-[28px] rounded-br-[8px]' : 'rounded-[28px] rounded-bl-[8px]'}`} style={{ backgroundColor: isSent ? theme.sentBubbleColor + 'ee' : theme.receivedBubbleColor + 'ee', color: isSent ? theme.textColorSent : theme.textColorReceived }}>{msg.text}</div>
                )}
              </div>
            </motion.div>
          );
        })}</AnimatePresence>
      </div>
      <div className="w-full flex flex-col z-20 shrink-0 pb-6 relative">
        <div className="w-full flex items-center gap-2 px-3 py-2"><button className="w-10 h-10 rounded-full flex items-center justify-center text-blue-600 bg-white/10 backdrop-blur-sm"><AndroidIcons.Plus /></button><div className="flex-1 min-h-[48px] bg-white/20 border border-transparent backdrop-blur-md rounded-[28px] px-5 py-2 flex items-center"><span className="text-[16px] text-gray-200 flex-1">RCS message</span><div className="flex gap-3 text-gray-200"><AndroidIcons.Smile /></div></div><button className="w-11 h-11 rounded-full flex items-center justify-center bg-blue-600 text-white shadow-md"><AndroidIcons.Mic /></button></div>
        <div className="w-full flex justify-center mt-2 h-6 items-center"><div className="rounded-full" style={{ width: isSamsung ? '120px' : '160px', height: isSamsung ? '4px' : '3px', backgroundColor: backgroundImage ? 'white' : theme.textColorReceived, opacity: 0.8 }} /></div>
      </div>
      <GeminiOverlay isVisible={geminiMode !== 'none'} mode={geminiMode === 'live' ? 'live' : 'overlay'} />
    </div>
  );
}
