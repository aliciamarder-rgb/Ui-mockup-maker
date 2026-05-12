"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Play, Plus, Trash2, Smartphone, Sparkles, TrendingUp, MessageSquare, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Player, PlayerRef } from '@remotion/player';
import { MainVideo } from '../remotion/MainVideo';
import { parseFigmaFile } from '@/lib/figma-parser';

export interface ChatMessage {
  id: string;
  text?: string;
  name?: string;
  gender?: 'male' | 'female' | 'other';
  sender: 'sent' | 'received';
  type?: 'text' | 'chip' | 'calendar' | 'map' | 'restaurant' | 'lift' | 'voice';
  status?: 'sent' | 'delivered' | 'read';
}

export type TemplateType = 'android-rcs' | 'gemini-android' | 'gemini-home' | 'gemini-chat' | 'gemini-widget' | 'gemini-directions' | 'gemini-pill' | 'gemini-automation';

interface AnalysisResult {
  backgroundColor: string;
  sentBubbleColor: string;
  receivedBubbleColor: string;
  textColorSent: string;
  textColorReceived: string;
  contactName: string;
  detectedFeature: string;
  layout?: {
    chatWindowBox: number[];
    inputBarBox: number[];
  };
  extractedText: Array<{
    sender: 'sent' | 'received';
    text: string;
    type?: string;
    name?: string;
  }>;
}

export default function Home() {
  const [geminiMode, setGeminiMode] = useState<'none' | 'overlay' | 'live'>('none');
  const [templateType, setTemplateType] = useState<TemplateType>('gemini-automation');
  const [currentHue, setCurrentHue] = useState(220);
  const [isExporting, setIsExporting] = useState<'mp4' | 'gif' | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [targetFeature, setTargetFeature] = useState("");
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  const [figmaUrl, setFigmaUrl] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(true);

  const [theme, setTheme] = useState({
    backgroundColor: '#0f1014',
    sentBubbleColor: '#312e3b',
    receivedBubbleColor: '#1c1a24',
    textColorSent: '#ffffff',
    textColorReceived: '#e2e0ed',
    contactName: 'Liam'
  });

  const [editableMessages, setEditableMessages] = useState<ChatMessage[]>([
    { id: 'auto-1', text: "Order me a Lyft to Dinosaur's Sandwiches on Market", sender: 'sent', type: 'text' },
    { id: 'auto-2', text: "I'm on it. I'll let you know when your order is ready for you to complete. In the meantime, you can leave this chat.", sender: 'received', name: 'Gemini', type: 'text' },
    { id: 'auto-3', text: "I've prepared your ride. Please open Lyft below to complete.", sender: 'received', name: 'Gemini', type: 'text' },
    { id: 'auto-4', text: "Ride to Dinosaurs prepared", sender: 'received', name: 'Lyft Widget', type: 'chip' },
    { id: 'auto-5', text: "Select Standard", sender: 'sent', type: 'text' },
    { id: 'auto-6', text: "Lyft", sender: 'sent', type: 'text' }
  ]);

  const [layoutBoxes, setLayoutBoxes] = useState<AnalysisResult['layout'] | null>(null);
  const playerRef = useRef<PlayerRef>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);


  const messageIds = editableMessages.map(m => m.id).join(',');
  useEffect(() => {
    if (playerRef.current) {
      playerRef.current.seekTo(0);
    }
  }, [messageIds]);

  const handleTemplateChange = (type: TemplateType) => {
    setTemplateType(type);
    
    // Seed appropriate defaults for each template so the user has fully editable controls
    if (type === 'gemini-automation') {
      setTheme(prev => ({
        ...prev,
        backgroundColor: '#0f1014',
        textColorReceived: '#ffffff',
        textColorSent: '#e8eaed'
      }));
      setEditableMessages([
        { id: 'auto-1', text: "Order me a Lyft to Dinosaur's Sandwiches on Market", sender: 'sent', type: 'text' },
        { id: 'auto-2', text: "I'm on it. I'll let you know when your order is ready for you to complete. In the meantime, you can leave this chat.", sender: 'received', name: 'Gemini', type: 'text' },
        { id: 'auto-3', text: "I've prepared your ride. Please open Lyft below to complete.", sender: 'received', name: 'Gemini', type: 'text' },
        { id: 'auto-4', text: "Ride to Dinosaurs prepared", sender: 'received', name: 'Lyft Widget', type: 'chip' },
        { id: 'auto-5', text: "Select Standard", sender: 'sent', type: 'text' },
        { id: 'auto-6', text: "Lyft", sender: 'sent', type: 'text' }
      ]);
    } else if (type === 'gemini-home') {
      setEditableMessages([
        { id: 'home-1', text: "Hi Kim, where should we start?", sender: 'received', name: 'Gemini', type: 'text' },
        { id: 'home-2', text: "Create image", sender: 'sent', type: 'text' },
        { id: 'home-3', text: "Write anything", sender: 'sent', type: 'text' },
        { id: 'home-4', text: "Create video", sender: 'sent', type: 'text' },
        { id: 'home-5', text: "Build an idea", sender: 'sent', type: 'text' }
      ]);
    } else if (type === 'gemini-pill') {
      setEditableMessages([
        { id: 'pill-1', text: "Your reservation has been booked", sender: 'received', name: 'Gemini', type: 'text' }
      ]);
    } else if (type === 'gemini-widget') {
      setEditableMessages([
        { id: 'wid-1', text: "Make me a widget about my upcoming trip to Puerto Rico", sender: 'sent', type: 'text' },
        { id: 'wid-2', text: "Trip to Puerto Rico • 78°F", sender: 'received', name: 'Gemini', type: 'text' },
        { id: 'wid-3', text: "Days to Go", sender: 'received', type: 'text' },
        { id: 'wid-4', text: "24", sender: 'received', type: 'text' },
        { id: 'wid-5', text: "8:35 PM", sender: 'received', type: 'text' },
        { id: 'wid-6', text: "SFO", sender: 'received', type: 'text' },
        { id: 'wid-7', text: "9:15 AM⁺¹", sender: 'received', type: 'text' },
        { id: 'wid-8', text: "SJU", sender: 'received', type: 'text' },
        { id: 'wid-9', text: "NBGK2S", sender: 'received', type: 'text' },
        { id: 'wid-10', text: "UA 58", sender: 'received', type: 'text' },
        { id: 'wid-11', text: "Nov 20 – 25", sender: 'received', type: 'text' },
        { id: 'wid-12', text: "Embassy Suites by Hilton Dorado", sender: 'received', type: 'text' }
      ]);
    } else if (type === 'android-rcs') {
      setEditableMessages([
        { id: '1', text: 'Hey, are we still on for later?', sender: 'received', name: 'Liam', gender: 'male' },
        { id: '2', text: 'Yes! Where should we meet?', sender: 'sent' },
        { id: '3', text: 'How about that new place downtown?', sender: 'received', name: 'Liam', gender: 'male' },
        { id: '4', text: 'The Snug on Fillmore St', sender: 'received', name: 'Liam', gender: 'male', type: 'chip' }
      ]);
    }
  };

  const addMessage = () => {
    const newId = Date.now().toString();
    setEditableMessages([...editableMessages, { id: newId, text: '', sender: 'sent' }]);
  };

  const updateMessage = (id: string, text: string) => {
    setEditableMessages(editableMessages.map(m => m.id === id ? { ...m, text } : m));
  };

  const updateMessageSender = (id: string, sender: 'sent' | 'received') => {
    setEditableMessages(editableMessages.map(m => m.id === id ? { ...m, sender } : m));
  };

  const updateMessageType = (id: string, type: ChatMessage['type']) => {
    setEditableMessages(editableMessages.map(m => m.id === id ? { ...m, type } : m));
  };

  const updateMessageName = (id: string, name: string) => {
    setEditableMessages(editableMessages.map(m => m.id === id ? { ...m, name } : m));
  };

  const updateMessageGender = (id: string, gender: 'male' | 'female' | 'other') => {
    setEditableMessages(editableMessages.map(m => m.id === id ? { ...m, gender } : m));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        setBackgroundImage(base64);
        
        // Auto-analyze with Vision API
        setIsAnalyzing(true);
        try {
          const response = await fetch('/api/vision', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              image: base64,
              prompt: "Extract all chat messages, colors, and the contact name from this Android RCS screenshot."
            }),
          });
          
          const data = await response.json();
          if (data.success && data.analysis) {
            const analysis: AnalysisResult = data.analysis;
            
            if (analysis.layout) {
              setLayoutBoxes(analysis.layout);
            }
            
            // Update Theme
            setTheme({
              backgroundColor: analysis.backgroundColor || '#f8f9ff',
              sentBubbleColor: analysis.sentBubbleColor || '#dbe1ff',
              receivedBubbleColor: analysis.receivedBubbleColor || '#e2e2e6',
              textColorSent: analysis.textColorSent || '#00174b',
              textColorReceived: analysis.textColorReceived || '#1a1c1e',
              contactName: analysis.contactName || 'Liam'
            });

            // Update Messages
            if (analysis.extractedText && analysis.extractedText.length > 0) {
              const newMessages: ChatMessage[] = analysis.extractedText.map((msg, i) => ({
                id: `analyzed-${i}-${Date.now()}`,
                text: msg.text,
                sender: msg.sender,
                name: msg.sender === 'received' ? analysis.contactName : undefined,
                type: (msg.type as ChatMessage['type']) || 'text'
              }));
              setEditableMessages(newMessages);
            }
          }
        } catch (err) {
          console.error("Analysis failed:", err);
        } finally {
          setIsAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFigmaImport = async () => {
    if (!figmaUrl) return;
    setIsAnalyzing(true);
    try {
      // Extract file key from URL
      const fileKeyMatch = figmaUrl.match(/(?:file|design)\/([a-zA-Z0-9]{20,})/);
      if (!fileKeyMatch) {
        alert("Invalid Figma URL. Please ensure it contains the file key.");
        return;
      }
      const fileKey = fileKeyMatch[1];

      // Extract node-id query parameter (handling hyphens or colons safely)
      const nodeIdMatch = figmaUrl.match(/node-id=([a-zA-Z0-9-_%:]+)/);
      const nodeId = nodeIdMatch ? decodeURIComponent(nodeIdMatch[1]).replace('-', ':') : undefined;

      const response = await fetch('/api/figma', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileKey, nodeId }),
      });

      const data = await response.json();
      if (data.success) {
        const elements = parseFigmaFile(data.data);
        alert(`Success! Extracted ${elements.length} text elements from Figma.`);
        console.log("Parsed Elements:", elements);
        
        // Simple heuristic: use the first few text elements as chat messages for now
        if (elements.length > 0) {
          const newMessages: ChatMessage[] = elements.slice(0, 5).map((el, i) => ({
            id: `figma-${i}-${Date.now()}`,
            text: el.text || '',
            sender: i % 2 === 0 ? 'received' : 'sent',
            name: i % 2 === 0 ? 'Figma' : undefined,
            type: 'text'
          }));
          setEditableMessages(newMessages);
        }
      } else {
        alert(`Figma Error: ${data.error}`);
      }
    } catch (err) {
      console.error("Figma import failed:", err);
      alert("Figma import failed.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExport = async (format: 'mp4' | 'gif') => {
    setIsExporting(format);
    try {
      const { renderMediaOnWeb } = await import('@remotion/web-renderer');
      
      const { getBlob } = await renderMediaOnWeb({
        composition: {
          component: MainVideo,
          durationInFrames: 270,
          fps: 30,
          width: templateType === 'gemini-directions' ? 1920 : 1080,
          height: templateType === 'gemini-directions' ? 1080 : 2400,
          id: templateType === 'gemini-directions' ? 'PillsAnimation' : 'MockupAnimation',
          defaultProps: {
            messages: editableMessages,
            theme,
            deviceType: 'pixel',
            templateType,
            geminiMode,
            backgroundImage
          }
        },
        inputProps: {
          messages: editableMessages,
          theme,
          deviceType: 'pixel',
          templateType,
          geminiMode,
          backgroundImage
        }
      });

      const blob = await getBlob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mockup.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export failed:", err);
      alert('Export failed.');
    } finally {
      setIsExporting(null);
    }
  };

  const applyHue = (h: number, dark: boolean = isDarkMode) => {
    setCurrentHue(h);
    if (dark) {
      setTheme({
        ...theme,
        backgroundColor: '#0f1014',
        sentBubbleColor: `hsl(${h}, 45%, 25%)`,
        receivedBubbleColor: '#202124',
        textColorSent: '#ffffff',
        textColorReceived: '#e8eaed'
      });
    } else {
      setTheme({
        ...theme,
        backgroundColor: `hsl(${h}, 30%, 98%)`,
        sentBubbleColor: `hsl(${h}, 60%, 85%)`,
        receivedBubbleColor: `hsl(${h}, 15%, 92%)`,
        textColorSent: `hsl(${h}, 80%, 15%)`,
        textColorReceived: `hsl(${h}, 20%, 10%)`
      });
    }
  };





  return (
    <div suppressHydrationWarning={true} className="min-h-screen text-white flex flex-col font-sans relative overflow-hidden bg-[#05060f]">
      {/* 2026 Ambient Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,_rgba(134,110,255,0.15),_transparent_70%)]" />

      {/* Simplified Header */}
      <header className="border-b border-white/5 p-4 flex justify-between items-center bg-black/20 backdrop-blur-3xl z-50">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg"><Sparkles size={14} className="text-white" /></div>
          <h1 className="font-black text-xs tracking-[0.3em] uppercase opacity-80 text-white">Mockup Builder</h1>
        </div>
        <div className="flex gap-3">
          <div className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-blue-400 flex items-center gap-2">
            <Smartphone size={12} /> Pixel 9 Pro
          </div>
          <div className="flex gap-2" suppressHydrationWarning={true}>
            <button suppressHydrationWarning={true} onClick={() => handleExport('mp4')} disabled={!!isExporting} className="px-6 py-2 bg-white text-black hover:bg-gray-200 disabled:opacity-50 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center">
              {isExporting === 'mp4' ? <Loader2 size={14} className="animate-spin text-black" /> : 'Export MP4'}
            </button>
            <button suppressHydrationWarning={true} onClick={() => handleExport('gif')} disabled={!!isExporting} className="px-6 py-2 bg-white/10 text-white hover:bg-white/20 disabled:opacity-50 rounded-xl text-xs font-black uppercase tracking-widest transition-all border border-white/10 flex items-center justify-center">
              {isExporting === 'gif' ? <Loader2 size={14} className="animate-spin text-white" /> : 'Export GIF'}
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative z-10">
        
        {/* Left Column: Visual Config (Streamlined) */}
        <div className="w-[300px] border-r border-white/5 flex flex-col overflow-hidden bg-black/40 backdrop-blur-xl">
          <div className="p-6 overflow-y-auto flex flex-col gap-10 scrollbar-hide">
            
            {/* GROUP 1: SCREEN SETUP */}
            <div className="space-y-6">
              <h2 className="text-xs font-black text-white/40 uppercase tracking-[0.2em] flex items-center gap-2">Visual Setup</h2>
              
              <div className="space-y-3">
                <label className="text-xs font-black text-gray-500 uppercase ml-1">1. Upload UI File / Analyze</label>
                <div className="group relative border border-white/10 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 hover:border-blue-500/40 transition-all cursor-pointer bg-white/[0.02]">
                  {isAnalyzing ? (
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 size={24} className="animate-spin text-blue-500" />
                      <span className="text-xs font-black uppercase text-blue-400">Gemini Analyzing...</span>
                    </div>
                  ) : (
                    <>
                      <input type="file" className="absolute inset-0 opacity-0 cursor-pointer z-10" accept="image/*,video/mp4,image/gif" multiple onChange={handleImageUpload} />
                      {backgroundImage ? (
                        <div className="w-full h-12 flex items-center gap-3">
                          <span className="text-xs font-black uppercase text-blue-400">Storyboard / Video Uploaded</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <ImageIcon size={16} className="text-gray-600 group-hover:text-blue-400" />
                          <span className="text-xs font-bold text-gray-500 uppercase tracking-tighter">Upload MP4 / Multi-Screens</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-500 uppercase ml-1">2. Figma Import (MCP)</label>
                <div className="flex gap-2">
                  <input type="text" placeholder="Figma URL..." value={figmaUrl} onChange={e => setFigmaUrl(e.target.value)} className="flex-1 bg-black/40 border border-white/5 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500/50" />
                  <button onClick={handleFigmaImport} className="p-2 bg-blue-600/20 text-blue-400 rounded-xl hover:bg-blue-600/30 transition-all">
                    <Play size={14} />
                  </button>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-500 uppercase ml-1">3. Template Preset</label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { id: 'gemini-automation', n: '🤖 Automation' },
                    { id: 'android-rcs', n: '💬 Magic Cue' },
                    { id: 'gemini-home', n: '✨ Gemini Start' },
                    { id: 'gemini-pill', n: '💊 VIS ID Bubble' },
                    { id: 'gemini-chat', n: '🧠 Gemini Convo' },
                    { id: 'gemini-widget', n: '🗃️ Gemini Widget' }
                  ].map(t => (
                    <button key={t.id} onClick={() => handleTemplateChange(t.id as TemplateType)} className={`px-4 py-3 rounded-xl border text-left transition-all ${templateType === t.id ? 'bg-blue-600/10 border-blue-500/50 text-white' : 'bg-white/[0.02] border-white/5 text-gray-500 hover:text-gray-300'}`}>
                      <span className="text-sm font-black uppercase tracking-widest">{t.n}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-500 uppercase ml-1">4. Assistant Overlay</label>
                <div className="grid grid-cols-3 gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
                  {['none', 'overlay', 'live'].map(m => (
                    <button key={m} onClick={() => setGeminiMode(m as 'none' | 'overlay' | 'live')} className={`py-2 text-xs font-black uppercase rounded-lg transition-all ${geminiMode === m ? 'bg-white/10 text-white shadow-xl' : 'text-gray-600 hover:text-gray-400'}`}>{m}</button>
                  ))}
                </div>
              </div>
            </div>

            {/* GROUP 2: SYSTEM STYLE */}
            <div className="space-y-6">
              <h2 className="text-xs font-black text-white/40 uppercase tracking-[0.2em] flex items-center gap-2">System Style</h2>
              


              <div className="space-y-3">
                <label className="text-xs font-black text-gray-500 uppercase ml-1">5. Material You Palette</label>
                <div className="p-3 bg-black/20 rounded-2xl border border-white/5 space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => { setIsDarkMode(false); applyHue(currentHue, false); }} className={`py-2 border text-xs font-black uppercase rounded-xl transition-all flex justify-center items-center gap-1.5 ${!isDarkMode ? 'bg-blue-600/20 border-blue-500/50 text-white' : 'bg-black/40 border-white/5 text-gray-600 hover:text-gray-400'}`}>
                      ☀️ Light
                    </button>
                    <button onClick={() => { setIsDarkMode(true); applyHue(currentHue, true); }} className={`py-2 border text-xs font-black uppercase rounded-xl transition-all flex justify-center items-center gap-1.5 ${isDarkMode ? 'bg-blue-600/20 border-blue-500/50 text-white' : 'bg-black/40 border-white/5 text-gray-600 hover:text-gray-400'}`}>
                      🌙 Dark
                    </button>
                  </div>
                  <div className="flex justify-between gap-1.5 pt-1">
                    {[{ h: 220, c: '#4285F4' }, { h: 140, c: '#34A853' }, { h: 280, c: '#9B72CB' }, { h: 340, c: '#D96570' }].map(p => (
                      <button key={p.h} onClick={() => applyHue(p.h)} className={`w-6 h-6 rounded-full transition-all border-2 ${currentHue === p.h ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-40 hover:opacity-100'}`} style={{ backgroundColor: p.c }} />
                    ))}
                  </div>
                  <input type="range" min="0" max="360" value={currentHue} className="w-full h-0.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-white" onChange={(e) => applyHue(parseInt(e.target.value))} />
                </div>
              </div>
            </div>

            {/* GROUP 3: CONTENT moved lower */}
            <div className="p-6 border-t border-white/5 space-y-4 bg-black/20">
              <h2 className="text-xs font-black text-white/40 uppercase tracking-[0.2em] flex items-center gap-2">Content Options</h2>
              <div className="space-y-2 p-4 bg-blue-500/5 rounded-2xl border border-blue-500/10">
                <input type="text" placeholder="Reddit Feature Search..." value={targetFeature} onChange={e => setTargetFeature(e.target.value)} className="w-full bg-black/40 border border-white/5 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500/50" />
                <button onClick={() => {}} className="w-full py-2 bg-blue-600/20 text-blue-400 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-600/30 transition-all flex items-center justify-center gap-2">
                  <TrendingUp size={12} /> Find Viral Convo
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Center Column: PREVIEW */}
        <div className="flex-1 bg-black/20 flex flex-col items-center justify-start pt-4 relative overflow-hidden">
          {templateType === 'gemini-directions' ? (
            <div className="relative shadow-[0_60px_120px_rgba(0,0,0,0.9)] rounded-[20px] border-[2px] border-white/5 overflow-hidden bg-transparent w-[720px] h-[405px] transform scale-[0.95] origin-top">
              <Player
                ref={playerRef} component={MainVideo} durationInFrames={270} compositionWidth={1920} compositionHeight={1080} fps={30}
                inputProps={{ messages: editableMessages, theme: theme, deviceType: 'pixel', geminiMode: geminiMode, templateType: templateType, backgroundImage: backgroundImage, layoutBoxes: layoutBoxes }}
                controls autoPlay loop style={{ width: '100%', height: '100%', background: 'transparent' }}
              />
            </div>
          ) : (
            <div className="relative shadow-[0_100px_200px_rgba(0,0,0,0.9)] rounded-[60px] border-[14px] border-[#181818] overflow-hidden bg-black w-[380px] h-[810px] transform scale-[0.80] origin-top">
              <Player
                ref={playerRef} component={MainVideo} durationInFrames={270} compositionWidth={1080} compositionHeight={2400} fps={30}
                inputProps={{ messages: editableMessages, theme: theme, deviceType: 'pixel', geminiMode: geminiMode, templateType: templateType, backgroundImage: backgroundImage, layoutBoxes: layoutBoxes }}
                controls autoPlay loop style={{ width: '100%', height: '100%' }}
              />
            </div>
          )}
        </div>

        {/* Right Column: SCRIPT */}
        <div className="w-[380px] border-l border-white/5 flex flex-col overflow-hidden bg-black/40 backdrop-blur-xl">
          <div className="p-6 overflow-y-auto flex flex-col gap-6 scrollbar-hide">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">Story Script</h2>
              <button onClick={addMessage} className="px-3 py-1 bg-white text-black text-xs font-black uppercase rounded-full transition-all shadow-lg flex items-center gap-1 active:scale-95"><Plus size={14} /> Add</button>
            </div>
            <div className="space-y-2">
              {editableMessages.map((msg, idx) => (
                <div key={msg.id} className="bg-white/[0.03] border border-white/10 rounded-xl p-3 space-y-2 relative group hover:bg-white/[0.05] transition-colors shadow-xl">
                  <div className="flex justify-between items-center px-0.5">
                    <span className="text-xs font-black text-gray-600 uppercase tracking-widest flex items-center gap-2"><MessageSquare size={10}/> Step {idx + 1}</span>
                    <button onClick={() => setEditableMessages(editableMessages.filter(m => m.id !== msg.id))} className="text-gray-700 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                  </div>
                  <div className="flex gap-2">
                    <select value={msg.sender} onChange={(e) => updateMessageSender(msg.id, e.target.value as 'sent' | 'received')} className="flex-1 bg-black/40 border border-white/10 text-xs font-black uppercase rounded-lg py-1.5 px-2 text-blue-400 outline-none cursor-pointer"><option value="received">RECV</option><option value="sent">SENT</option></select>
                    <select value={msg.type || 'text'} onChange={(e) => updateMessageType(msg.id, e.target.value as ChatMessage['type'])} className="flex-1 bg-black/40 border border-white/10 text-xs font-black uppercase rounded-lg py-1.5 px-2 text-purple-400 outline-none cursor-pointer"><option value="text">TEXT</option><option value="chip">MAP</option><option value="calendar">CAL</option></select>
                  </div>
                  {msg.sender === 'received' && (
                    <div className="flex gap-2"><input type="text" value={msg.name || ''} onChange={(e) => updateMessageName(msg.id, e.target.value)} className="flex-1 bg-black/40 border border-white/10 text-[12px] font-medium rounded-lg px-3 py-1.5 text-white outline-none" placeholder="Sender Name" /><select value={msg.gender || 'female'} onChange={(e) => updateMessageGender(msg.id, e.target.value as 'male' | 'female' | 'other')} className="bg-black/40 border border-white/10 text-[11px] font-black uppercase rounded-lg px-2 py-1.5 text-gray-400 outline-none cursor-pointer"><option value="female">Woman</option><option value="male">Man</option></select></div>
                  )}
                  <textarea value={msg.text || ''} onChange={(e) => updateMessage(msg.id, e.target.value)} className="w-full bg-black/60 border border-white/10 text-[14px] leading-snug font-medium rounded-xl p-2 text-gray-100 min-h-[50px] resize-none outline-none transition-all placeholder:text-gray-800" placeholder="Type message..." />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
