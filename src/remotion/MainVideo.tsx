import React from 'react';
import { Img, useVideoConfig, interpolate, spring, useCurrentFrame, AbsoluteFill } from 'remotion';

export interface ChatMessage {
  id: string;
  text?: string;
  name?: string;
  gender?: 'male' | 'female' | 'other';
  sender: 'sent' | 'received';
  type?: 'text' | 'chip' | 'calendar' | 'map' | 'restaurant' | 'lift' | 'voice';
  status?: 'sent' | 'delivered' | 'read';
}

export interface UITheme {
  backgroundColor: string;
  sentBubbleColor: string;
  receivedBubbleColor: string;
  textColorSent: string;
  textColorReceived: string;
  contactName: string;
}

interface MainVideoProps {
  messages: ChatMessage[];
  theme: UITheme;
  deviceType: string;
  templateType: string;
  geminiMode: string;
  backgroundImage: string | null;
  layoutBoxes?: {
    chatWindowBox: number[];
    inputBarBox: number[];
  } | null;
}

const Icons = {
  Cellular: () => <svg width="42" height="42" viewBox="0 0 24 24" fill="currentColor"><path d="M2 22h16V6L2 22z" fillOpacity="0.3"/><path d="M2 22h12V10L2 22z"/></svg>,
  Wifi: () => <svg width="42" height="42" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C7.3 3 3.1 5 0 8.1L12 21L24 8.1C20.9 5 16.7 3 12 3z"/></svg>,
  Battery: () => <svg width="42" height="42" viewBox="0 0 24 24" fill="currentColor"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z"/></svg>,
  ArrowBack: () => <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>,
  Dots: () => <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>,
  Plus: () => <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Mic: ({color = "currentColor"}: {color?: string}) => <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>,
  Camera: ({color = "currentColor"}: {color?: string}) => <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>,
  GeminiSparkle: () => (
    <svg width="64" height="64" viewBox="0 0 24 24" fill="none"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z" fill="url(#g)"/><defs><linearGradient id="g" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse"><stop stopColor="#4285F4"/><stop offset="0.5" stopColor="#9B72CB"/><stop offset="1" stopColor="#D96570"/></linearGradient></defs></svg>
  ),
  GoogleCalendar: () => (
    <svg width="64" height="64" viewBox="0 0 192 192"><path fill="#4285F4" d="M168 48V36c0-6.6-5.4-12-12-12h-12V48h24z"/><path fill="#34A853" d="M48 168h12c6.6 0 12-5.4 12-12v-12H48v24z"/><path fill="#FBBC05" d="M144 168h12c6.6 0 12-5.4 12-12v-12h-24v24z"/><path fill="#EA4335" d="M48 24H36c-6.6 0-12 5.4-12 12v12h24V24z"/><path fill="#4285F4" d="M48 48h96v96H48z"/><path fill="#FFF" d="M74.5 114.4c-1.8 0-3.4-.4-4.8-1.2-1.4-.8-2.5-1.9-3.3-3.4-.8-1.5-1.2-3.2-1.2-5.1h6.8c0 1.2.3 2.2.9 3 .6.8 1.4 1.2 2.5 1.2 1.1 0 2-.4 2.6-1.1.6-.7.9-1.7.9-2.9 0-1.2-.3-2.2-.9-2.9-.6-.7-1.5-1.1-2.6-1.1h-2.1v-5.4h2.1c1 0 1.8-.3 2.4-1 .6-.7.9-1.5.9-2.6 0-1-.3-1.8-.8-2.4-.5-.6-1.3-.9-2.3-.9-1 0-1.8.3-2.3.9-.5.6-.8 1.4-.8 2.4h-6.6c0-1.8.4-3.4 1.2-4.8.8-1.4 1.9-2.5 3.3-3.3 1.4-.8 3-1.2 4.8-1.2 1.8 0 3.4.4 4.8 1.2 1.4.8 2.5 1.9 3.3 3.3.8 1.4 1.2 3 1.2 4.8 0 1.4-.3 2.6-.8 3.7-.5 1.1-1.3 2-2.3 2.7 1.2.6 2.2 1.5 2.9 2.7.7 1.2 1.1 2.6 1.1 4.2 0 1.9-.4 3.6-1.2 5.1-.8 1.5-1.9 2.6-3.3 3.4-1.4.8-3 1.2-4.8 1.2zM104.5 113.4V81.2h-9.4v-5.4h16.2v37.6h-6.8z"/></svg>
  ),
};

const getAvatar = (name: string | undefined, gender: string | undefined) => {
  const seed = (name || "anon").toLowerCase().trim();
  const numSeed = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const maleAvatars = ["https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=200&h=200&auto=format&fit=crop", "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&h=200&auto=format&fit=crop", "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&h=200&auto=format&fit=crop", "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&h=200&auto=format&fit=crop"];
  const femaleAvatars = ["https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&h=200&auto=format&fit=crop", "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&h=200&auto=format&fit=crop", "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&h=200&auto=format&fit=crop", "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200&h=200&auto=format&fit=crop"];
  if (gender === 'male') return maleAvatars[numSeed % maleAvatars.length];
  if (gender === 'female') return femaleAvatars[numSeed % femaleAvatars.length];
  return `https://i.pravatar.cc/300?u=${seed}`;
};

const GeminiOverlay: React.FC<{mode: string, frame: number}> = ({ mode, frame }) => {
  const isLive = mode === "live";
  const op = spring({ frame, fps: 30, config: { damping: 20 } });
  if (isLive) {
    return (
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', zIndex: 1000, opacity: op }}>
        <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: 800, height: 400, background: 'radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, transparent 70%)', filter: 'blur(60px)', opacity: 0.8 }} />
        <div style={{ position: 'relative', width: '100%', height: 220, background: 'black', borderRadius: '100px 100px 0 0', border: '2px solid rgba(255,255,255,0.1)', padding: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', transform: `translateY(${interpolate(op, [0, 1], [220, 0])}px)` }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg><span style={{ fontSize: 48, color: '#fff', fontWeight: '500' }}>Ask Gemini</span></div>
           <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}><Icons.Mic color="white" /><div style={{ width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="60" height="60" viewBox="0 0 24 24" fill="white"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /></svg></div></div>
        </div>
      </div>
    );
  }
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', zIndex: 1000, padding: 40, opacity: op }}>
      <div style={{ width: '100%', background: '#1e1e20', borderRadius: 80, padding: 60, display: 'flex', flexDirection: 'column', gap: 40, border: '1px solid rgba(255,255,255,0.1)', transform: `translateY(${interpolate(op, [0, 1], [400, 0])}px)` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><svg width="40" height="40" viewBox="0 0 24 24" fill="#F87171"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /></svg><span style={{ fontSize: 36, color: '#eee', fontWeight: '500' }}>Good morning</span></div><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></div>
        <div style={{ fontSize: 56, color: 'white', fontWeight: '400', lineHeight: 1.2 }}>Type, talk, or share a photo to Gemini Advanced</div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}><div style={{ background: 'white', borderRadius: 100, padding: '24px 60px', display: 'flex', gap: 80 }}><Icons.Mic color="black" /><Icons.Camera color="black" /></div></div>
      </div>
    </div>
  );
};

export const MainVideo: React.FC<MainVideoProps> = ({ 
  messages = [], 
  theme = { backgroundColor: '#f8f9ff', textColorReceived: '#1a1c1e', contactName: 'Liam', sentBubbleColor: '#dbe1ff', receivedBubbleColor: '#e2e2e6', textColorSent: '#00174b' }, 
  templateType = 'android-rcs', 
  geminiMode = 'none', 
  backgroundImage = null
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const brandFont = 'Product Sans, sans-serif';

  const entranceSpring = spring({ frame, fps, config: { damping: 14, stiffness: 80 } });
  const topY = interpolate(entranceSpring, [0, 1], [-200, 0]);
  const bottomY = interpolate(entranceSpring, [0, 1], [200, 0]);
  const scaleEntrance = interpolate(entranceSpring, [0, 1], [0.9, 1]);
  const opacityEntrance = interpolate(entranceSpring, [0, 1], [0, 1]);

  let scrollY = 0;
  messages.forEach((msg, i) => {
    const appearFrame = i * 60;
    const springVal = spring({ frame: frame - appearFrame, fps, config: { damping: 20, stiffness: 100 } });
    let msgHeight = 180;
    if (msg.text && msg.text.length > 40) msgHeight += 80;
    if (['chip', 'calendar'].includes(msg.type || '')) msgHeight = 160;
    scrollY -= springVal * msgHeight;
  });

  const getTypedText = (text: string | undefined, startFrame: number, speed: number = 1.5) => {
    if (!text) return '';
    const length = Math.floor(interpolate(frame - startFrame, [0, text.length * speed], [0, text.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
    return text.slice(0, length);
  };

  const renderHome = () => {
    const mainTitle = messages[0]?.text || "Hi Kim, where should we start?";
    const typedTitle = getTypedText(mainTitle, 20);
    const chips = messages.length > 1 ? messages.slice(1, 6).map(m => m.text || "") : ['Create image', 'Write anything', 'Create video', 'Build an idea', 'Deep Research'];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: theme.backgroundColor || '#f8f9ff', fontFamily: brandFont }}>
        {backgroundImage && <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}><Img src={backgroundImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>}
        <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', height: '100%', padding: '0 60px' }}>
          <div style={{ height: 110, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 42, color: backgroundImage ? 'white' : theme.textColorReceived || '#1a1c1e' }}><span>9:30</span><div style={{ display: 'flex', gap: 24 }}><Icons.Wifi /><Icons.Cellular /><Icons.Battery /></div></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '40px 0' }}><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={backgroundImage ? 'white' : "#1a1c1e"} strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg><span style={{ fontSize: 48, fontWeight: '500', color: backgroundImage ? 'white' : theme.textColorReceived || '#1a1c1e' }}>Gemini</span><div style={{ width: 80, height: 80, borderRadius: '50%', overflow: 'hidden' }}><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100" style={{ width: '100%' }} alt="avatar"/></div></div>
          <div style={{ flex: 1, paddingTop: 100, display: 'flex', flexDirection: 'column', gap: 60 }}>
            <Icons.GeminiSparkle />
            <h1 style={{ fontSize: 96, fontWeight: '500', lineHeight: 1.1, color: backgroundImage ? 'white' : theme.textColorReceived || '#1a1c1e' }}>{typedTitle}</h1>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'flex-start' }}>{chips.map((t, i) => {
              const cs = spring({ frame: frame - (30 + i * 5), fps });
              const typedChip = getTypedText(t, 30 + i * 5, 1);
              return <div key={i} style={{ background: theme.receivedBubbleColor || 'rgba(255,255,255,0.9)', border: '1px solid rgba(255,255,255,0.05)', padding: '24px 48px', borderRadius: 100, fontSize: 42, fontWeight: '500', color: theme.textColorReceived || '#444', opacity: cs, transform: `translateX(${interpolate(cs, [0, 1], [-20, 0])}px)` }}>{typedChip}</div>
            })}</div>
          </div>
          <div style={{ paddingBottom: 100 }}><div style={{ background: theme.receivedBubbleColor || 'rgba(255,255,255,0.9)', borderRadius: 80, padding: 40, border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: 40 }}>
            <span style={{ color: '#aaa', fontSize: 44 }}>Ask Gemini</span>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><div style={{ display: 'flex', gap: 40 }}><Icons.Plus /><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#444" strokeWidth="2"><path d="M2 12h20M12 2v20"/></svg></div><div style={{ display: 'flex', gap: 40, alignItems: 'center' }}><div style={{ background: '#f0f0f0', padding: '12px 32px', borderRadius: 40, fontSize: 36, color: theme.textColorReceived || '#1a1c1e' }}>Thinking</div><Icons.Mic color="#444"/><div style={{ width: 80, height: 80, background: '#f0f4f9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="48" height="48" viewBox="0 0 24 24" fill="#444"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z"/></svg></div></div></div>
          </div></div>
        </div>
      </div>
    );
  };

  const renderLive = () => {
    const liveScale = interpolate(Math.sin(frame / 10), [-1, 1], [1, 1.1]);
    return (
      <div style={{ height: '100%', background: 'black', display: 'flex', flexDirection: 'column', fontFamily: brandFont }}>
        {backgroundImage && <div style={{ position: 'absolute', inset: 0, opacity: 0.6 }}><Img src={backgroundImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>}
        <div style={{ position: 'relative', zIndex: 10, height: '100%', display: 'flex', flexDirection: 'column' }}>
          <div style={{ height: 110, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 80px', color: 'white', opacity: 0.8 }}><span>9:30</span><div style={{ display: 'flex', gap: 24 }}><Icons.Wifi /><Icons.Cellular /><Icons.Battery /></div></div>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 100, alignItems: 'center', gap: 20, color: 'white' }}><svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z"/></svg><span style={{ fontSize: 40, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 4 }}>Live</span></div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 600, height: 600, background: 'radial-gradient(circle, #4285F4 0%, transparent 70%)', filter: 'blur(80px)', opacity: 0.6, transform: `scale(${liveScale})` }} />
          </div>
          <div style={{ padding: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}><Icons.Camera color="white"/></div>
            <div style={{ width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}><Icons.Plus /></div>
            <div style={{ width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}><svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg></div>
            <div style={{ width: 140, height: 140, borderRadius: '50%', background: '#ea4335', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}><svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></div>
          </div>
        </div>
      </div>
    );
  };

  const renderChat = () => {
    const s1 = spring({ frame: frame - 10, fps });
    const mainTitle = messages[0]?.text || "Hi Kim, where should we start?";
    const typedTitle = getTypedText(mainTitle, 10);
    const cardText = messages[1]?.text || "Quiz me on DNA replication";
    const typedCard = getTypedText(cardText, 30);
    const promptText = messages[2]?.text || "Type something here...";
    const typedPrompt = getTypedText(promptText, 60);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: theme.backgroundColor || '#f8f9ff', padding: '0 60px', fontFamily: brandFont }}>
        {backgroundImage && <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}><Img src={backgroundImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>}
        <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ height: 110, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 42, color: backgroundImage ? 'white' : theme.textColorReceived || '#1a1c1e' }}><span>9:30</span><div style={{ display: 'flex', gap: 24 }}><Icons.Wifi /><Icons.Cellular /><Icons.Battery /></div></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '40px 0' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={backgroundImage ? 'white' : "#1a1c1e"} strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            <span style={{ fontSize: 48, fontWeight: '500', color: backgroundImage ? 'white' : theme.textColorReceived || '#1a1c1e' }}>Gemini</span>
            <div style={{ width: 80, height: 80, borderRadius: '50%', overflow: 'hidden' }}><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100" style={{ width: '100%' }} alt="avatar"/></div>
          </div>
          <div style={{ flex: 1, padding: '40px 0', display: 'flex', flexDirection: 'column', gap: 40 }}>
            <Icons.GeminiSparkle />
            <h1 style={{ fontSize: 96, fontWeight: '500', lineHeight: 1.1, color: backgroundImage ? 'white' : theme.textColorReceived || '#1a1c1e' }}>{typedTitle}</h1>
            <div style={{ background: theme.receivedBubbleColor || 'white', borderRadius: 60, padding: 40, border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: 30, marginTop: 40, opacity: s1, transform: `scale(${s1})` }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ width: 120, height: 120, background: '#eee', borderRadius: 20, overflow: 'hidden' }}><img src="https://images.unsplash.com/photo-1530026405186-ed1f139313f8?q=80&w=200" style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="card"/></div>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
               </div>
               <div style={{ fontSize: 48, fontWeight: '400', color: theme.textColorReceived || '#1a1c1e' }}>{typedCard}</div>
            </div>
          </div>
          <div style={{ paddingBottom: 100 }}><div style={{ background: theme.receivedBubbleColor || 'white', borderRadius: 100, padding: '36px 60px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 8px 32px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
              <Icons.Plus />
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#444" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            </div>
            <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
              <div style={{ background: '#f0f0f0', padding: '12px 32px', borderRadius: 40, fontSize: 36, fontWeight: '500', color: theme.textColorReceived || '#1a1c1e' }}>{typedPrompt}</div>
              <Icons.Mic color="#444" />
              <div style={{ width: 80, height: 80, background: theme.textColorReceived || '#1a1c1e', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M5 12l5 5L20 7"/></svg></div>
            </div>
          </div></div>
        </div>
      </div>
    );
  };

  const renderRCS = () => {
    let typedRcsPrompt = "RCS message";
    messages.forEach((msg, i) => {
      const appearFrame = i * 60;
      if (msg.sender === 'sent' && frame >= appearFrame && frame < appearFrame + 40) {
        typedRcsPrompt = getTypedText(msg.text, appearFrame, 1.5);
      }
    });
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', backgroundColor: theme.backgroundColor || '#f8f9ff', fontFamily: brandFont }}>
        {backgroundImage && <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}><Img src={backgroundImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>}
        <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ height: 110, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 80px', fontSize: 42, fontWeight: '500', color: backgroundImage ? 'white' : theme.textColorReceived }}><span style={{ color: backgroundImage ? 'white' : theme.textColorReceived }}>9:30</span><div style={{ display: 'flex', gap: 24 }}><Icons.Wifi /><Icons.Cellular /><Icons.Battery /></div></div>
          <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px 20px', borderBottom: '1px solid rgba(0,0,0,0.05)' }}><div style={{ display: 'flex', alignItems: 'center', gap: 32 }}><div style={{ color: backgroundImage ? 'white' : theme.textColorReceived }}><Icons.ArrowBack /></div><div style={{ width: 110, height: 110, borderRadius: '50%', backgroundColor: '#e2e8f0', overflow: 'hidden' }}><Img src={getAvatar(theme.contactName, 'male')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="avatar"/></div><span style={{ fontSize: 56, fontWeight: '500', color: backgroundImage ? 'white' : theme.textColorReceived }}>{theme.contactName || 'Liam'}</span></div><div style={{ display: 'flex', alignItems: 'center', gap: 60, color: backgroundImage ? 'white' : theme.textColorReceived, marginRight: 20 }}><svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg><svg width="44" height="44" viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg><Icons.Dots /></div></div>
          <div style={{ flex: 1, padding: '60px 50px 140px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', overflow: 'hidden' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 40, transform: `translateY(${scrollY}px)` }}>
              {messages.map((msg, i) => {
                const appearFrame = i * 60;
                const sp = spring({ frame: frame - appearFrame, fps, config: { damping: 15 } });
                const isS = msg.sender === 'sent';
                const typedText = getTypedText(msg.text, appearFrame + 10);
                if (frame < appearFrame) return null;
                if (['chip', 'calendar'].includes(msg.type || '')) {
                  return (
                    <div key={msg.id} style={{ 
                      alignSelf: 'flex-start', 
                      background: 'white', 
                      border: '2px solid transparent',
                      backgroundImage: 'linear-gradient(white, white), linear-gradient(135deg, #4285F4, #9B72CB, #D96570)',
                      backgroundOrigin: 'border-box',
                      backgroundClip: 'padding-box, border-box',
                      padding: '20px 40px', 
                      borderRadius: 100, 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 20, 
                      transform: `translateY(${interpolate(sp, [0, 1], [60, 0])}px) scale(${interpolate(sp, [0, 1], [0.96, 1])})`, 
                      opacity: sp,
                      boxShadow: '0 6px 24px rgba(139, 92, 246, 0.15)',
                      marginTop: 10,
                      marginBottom: 10
                    }}>
                      <div style={{ width: 46, height: 46, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {msg.type === 'calendar' ? <Icons.GoogleCalendar /> : <span style={{ fontSize: 36 }}>📍</span>}
                      </div>
                      <span style={{ fontSize: 42, color: '#1a1c1e', fontWeight: '500' }}>{msg.text || "Add details"}</span>
                    </div>
                  );
                }
                return (
                  <div key={msg.id} style={{ alignSelf: isS ? 'flex-end' : 'flex-start', maxWidth: '85%', transform: `translateY(${interpolate(sp, [0, 1], [60, 0])}px) scale(${interpolate(sp, [0, 1], [0.96, 1])})`, opacity: sp }}>
                    {!isS && <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 12 }}><div style={{ width: 72, height: 72, borderRadius: '50%', overflow: 'hidden' }}><Img src={getAvatar(msg.name, msg.gender)} style={{ width: '100%' }} alt="avatar"/></div><span style={{ fontSize: 36, fontWeight: '500', color: backgroundImage ? 'white' : theme.textColorReceived }}>{msg.name || 'User'}</span></div>}
                    <div style={{ backgroundColor: isS ? theme.sentBubbleColor : (backgroundImage ? 'rgba(255,255,255,0.95)' : (theme.receivedBubbleColor || '#f1f3f4')), color: isS ? theme.textColorSent : theme.textColorReceived, padding: '32px 52px', borderRadius: isS ? '48px 48px 8px 48px' : '48px 48px 48px 8px', fontSize: 48, border: '1px solid rgba(0,0,0,0.02)', fontWeight: '400', letterSpacing: '-0.3px' }}>{typedText}</div>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ width: '100%', padding: '20px 40px 80px' }}>
            

            
            <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}><div style={{ color: backgroundImage ? 'white' : '#444' }}><Icons.Plus /></div><div style={{ flex: 1, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.9)', border: '1px solid #ddd', padding: '0 40px', fontSize: 44, color: '#666', display: 'flex', alignItems: 'center', backdropFilter: 'blur(10px)' }}>{typedRcsPrompt}</div><div style={{ width: 120, height: 120, borderRadius: '50%', backgroundColor: theme.sentBubbleColor || '#4285F4', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}><Icons.Mic color="white"/></div></div><div style={{ display: 'flex', justifyContent: 'center', marginTop: 40 }}><div style={{ width: 320, height: 10, backgroundColor: backgroundImage ? 'white' : theme.textColorReceived, borderRadius: 5, opacity: 0.8 }} /></div></div>
        </div>
      </div>
    );
  };

  const renderPill = () => {
    const appearFrame = 10;
    const sp = spring({ frame: frame - appearFrame, fps, config: { damping: 14 } });
    const typedText = getTypedText(messages[0]?.text || "Your reservation has been booked", appearFrame + 15);

    if (frame < appearFrame) return <div style={{ flex: 1, backgroundColor: '#000000' }} />;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', backgroundColor: '#000000', justifyContent: 'center', alignItems: 'center', padding: '0 40px' }}>
        <div style={{ 
          transform: `scale(${sp})`, 
          opacity: sp,
          background: '#0f1014', 
          borderRadius: '100px', 
          padding: '36px 64px', 
          display: 'flex', 
          alignItems: 'center', 
          gap: 32,
          border: '1.5px solid rgba(255, 255, 255, 0.05)',
          boxShadow: '0 4px 60px rgba(0,0,0,0.5)',
          position: 'relative',
          overflow: 'visible'
        }}>
          {/* Strong beautiful glowing surround matching exact blueprint design */}
          <div style={{
            position: 'absolute',
            inset: -3,
            background: 'linear-gradient(135deg, #4285F4 0%, #1558d6 35%, #d93025 65%, #f9ab00 85%, #188038 100%)',
            filter: 'blur(25px)',
            opacity: 0.9,
            borderRadius: '104px',
            zIndex: -1
          }} />
          <div style={{
            position: 'absolute',
            inset: 0,
            background: '#0f1014',
            borderRadius: '100px',
            zIndex: 0
          }} />

          <svg width="48" height="48" viewBox="0 0 24 24" fill="white" style={{ position: 'relative', zIndex: 10 }}>
            <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
          </svg>

          <span style={{ color: '#ffffff', fontSize: 52, fontWeight: '500', letterSpacing: '-0.5px', whiteSpace: 'nowrap', position: 'relative', zIndex: 10 }}>
            {typedText}
          </span>
        </div>
      </div>
    );
  };

  const getContent = () => {
    switch(templateType) {
      case 'gemini-home': return renderHome();
      case 'gemini-chat': return renderChat();
      case 'gemini-live-full': return renderLive();
      case 'gemini-pill': return renderPill();
      default: return renderRCS();
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: backgroundImage ? 'black' : (theme.backgroundColor || '#f8f9ff') }}>
      {getContent()}
      {geminiMode !== 'none' && <div style={{ position: 'absolute', inset: 0, zIndex: 1000 }}><GeminiOverlay mode={geminiMode} frame={frame} /></div>}
    </AbsoluteFill>
  );
};
