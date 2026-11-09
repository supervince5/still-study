import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Sun, Thermometer, AudioLines, Power, MoveUpRight, Pause, Play, RotateCcw, X, SlidersHorizontal, ArrowUpRight, LampDesk, Moon, BookOpen } from 'lucide-react';
import Scene from './Scene';
import './style.css';

const defaults = { power: true, brightness: 72, warmth: 4000, temperature: 23.4, noise: 38 };
function Slider({ label, value, min, max, step = 1, unit, onChange, ends, disabled = false }) {
  return <div className={`slider-control ${disabled ? 'is-disabled' : ''}`}><label><span>{label}</span><strong>{value.toLocaleString()}<small>{unit}</small></strong><input aria-label={label} type="range" min={min} max={max} step={step} value={value} disabled={disabled} style={{ '--progress': `${(value - min) / (max - min) * 100}%` }} onChange={e => onChange(Number(e.target.value))}/></label><div className="range-ends"><span>{ends[0]}</span><span>{ends[1]}</span></div></div>;
}
function App() {
  const [settings, setSettings] = useState(defaults);
  const [rotating, setRotating] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [simulator, setSimulator] = useState(false);
  const [panel, setPanel] = useState(null);
  const [preset, setPreset] = useState('Everyday');
  const [elapsed, setElapsed] = useState(0);
  const [session, setSession] = useState(false);
  const { power, brightness, warmth, temperature, noise } = settings;
  const lux = power ? Math.round(80 + brightness * 4) : 80;
  const update = (key, value) => { setSettings(s => ({ ...s, [key]: value })); setPreset(null); };
  useEffect(() => { if (!session) return; const id = setInterval(() => setElapsed(t => t + 1), 1000); return () => clearInterval(id); }, [session]);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setRotating(!media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  function choose(name, brightness, warmth) { setSettings(s => ({ ...s, power: true, brightness, warmth })); setPreset(name); }
  const time = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`;
  const balanced = lux >= 300 && lux <= 400 && noise <= 45 && temperature >= 21 && temperature <= 26;
  return <>
    <header className="header"><a className="wordmark" href="#" aria-label="Still home"><span className="brand-icon">s</span>still<span className="brand-dot">.</span></a><nav aria-label="Main navigation"><button className={!panel ? 'nav-active' : ''} onClick={() => setPanel(null)}>Your space</button><button onClick={() => setPanel('about')}>The idea <ArrowUpRight size={13}/></button></nav><span className="demo-pill"><i/>Prototype · simulated data</span></header>
    <main>
      <section className="intro"><div className="eyebrow">A LITTLE SPACE. A LOT MORE FOCUS.</div><h1>Make room for <span>clear thinking.</span></h1><p>A calmer study space starts with the little things.</p></section>
      <section className="workspace" aria-label="Device controls and 3D preview">
        <aside className="controls left-controls"><div className="section-label"><Sun size={16}/>YOUR LIGHT</div><div className="power-row"><div><h2>Set the mood.</h2><span>{power ? 'Your light is on' : 'Your light is off'}</span></div><button className={`power-switch ${power ? 'on' : ''}`} role="switch" aria-checked={power} aria-label="Lamp power" onClick={() => update('power', !power)}><Power size={17}/></button></div><Slider label="Brightness" value={brightness} unit="%" min={0} max={100} onChange={v => update('brightness', v)} ends={['Soft', 'Bright']} disabled={!power}/><Slider label="Light temperature" value={warmth} unit=" K" min={2700} max={6500} step={100} onChange={v => update('warmth', v)} ends={['Warm', 'Cool']} disabled={!power}/><p className="control-note">Small adjustments.<br/>A space that feels like yours.</p></aside>
        <div className="device-stage"><div className={`halo ${power ? '' : 'off'}`} style={{ opacity: power ? brightness / 180 : 0 }}/><span className="model-label"><i/> STILL ONE <span>/ 01</span></span><Scene {...settings} rotating={rotating} lux={lux}/><div className="orbit-tools"><span className="drag-hint">Drag to explore</span><span className="tool-divider"/><button aria-label={rotating ? 'Pause rotation' : 'Resume rotation'} title={rotating ? 'Pause rotation' : 'Resume rotation'} onClick={() => setRotating(r => !r)}>{rotating ? <Pause size={14}/> : <Play size={14}/>}</button><button aria-label="Reset settings" title="Reset settings" onClick={() => { setSettings(defaults); setPreset('Everyday'); }}><RotateCcw size={14}/></button></div></div>
        <aside className="controls right-controls"><div className="section-label"><SlidersHorizontal size={15}/>YOUR ENVIRONMENT</div><h2>A feel for your space.</h2><p className="sensor-subtitle">Sample readings, in real time.</p><div className="reading"><span className="reading-icon"><Thermometer size={18}/></span><div><span>Room temperature</span><strong>{temperature.toFixed(1)}<small>°C</small></strong></div><span className="reading-state">{temperature >= 21 && temperature <= 26 ? 'Comfortable' : temperature < 21 ? 'Cool' : 'Warm'}</span></div><div className="reading"><span className="reading-icon"><AudioLines size={18}/></span><div><span>Ambient sound</span><strong>{noise}<small>dB</small></strong></div><span className="reading-state">{noise <= 45 ? 'Quiet' : 'Elevated'}</span></div><div className="reading"><span className="reading-icon"><Sun size={18}/></span><div><span>Desk illuminance</span><strong>{lux}<small>lux</small></strong></div><span className="reading-state">{lux < 300 ? 'Dim' : lux > 400 ? 'Bright' : 'Balanced'}</span></div><button className="text-button sim-toggle" aria-expanded={simulator} onClick={() => setSimulator(v => !v)}>Adjust demo environment <span>{simulator ? '−' : '+'}</span></button>{simulator && <div className="sim-controls"><Slider label="Room temperature" value={temperature} min={16} max={32} step={0.1} unit="°C" onChange={v => update('temperature', v)} ends={['16°C', '32°C']}/><Slider label="Ambient noise" value={noise} min={20} max={85} unit=" dB" onChange={v => update('noise', v)} ends={['Quiet', 'Loud']}/></div>}</aside>
      </section>
      <section className="under-device"><div className="preset-label">FIND YOUR SETTING</div><div className="presets" aria-label="Light presets">{[['Everyday', Sun, 72, 4000], ['Deep focus', BookOpen, 80, 5000], ['Wind down', Moon, 28, 2700]].map(([name, Icon, b, w]) => <button key={name} aria-pressed={preset === name} className={preset === name ? 'selected' : ''} onClick={() => choose(name, b, w)}><Icon size={14}/>{name}</button>)}</div><p className="balance-note"><span className={balanced ? 'status-dot' : 'status-dot amber'}/>{balanced ? 'A little balance goes a long way.' : lux < 300 ? 'Try a little more light for your next chapter.' : noise > 45 ? 'A quieter corner could help you settle in.' : temperature < 21 || temperature > 26 ? 'Notice how the room feels as you study.' : 'Find the brightness that feels right for you.'}</p></section>
      <section className="session-bar"><div className="session-icon"><LampDesk size={22}/></div><div className="session-copy"><h3>{session ? 'A moment to focus.' : elapsed ? 'Take a breath. Pick up when you’re ready.' : 'Your next good study session starts here.'}</h3><p>{session ? 'Your timer is running. Make yourself comfortable.' : 'Settle in, tune your space, and take it one thing at a time.'}</p></div><span className="timer" aria-label="Session duration">{time}</span><button className="session-button" onClick={() => setSession(s => !s)}>{session ? 'Pause session' : elapsed ? 'Resume session' : 'Start a session'}{session ? <Pause size={15}/> : <MoveUpRight size={16}/>}</button></section>
    </main><footer><span>Designed for a little more focus.</span><span>ENGE 1414 <span className="footer-dot">·</span> Team A4 <span className="footer-dot">·</span> Fall 2026</span><button onClick={() => setPanel('demo')}>About this prototype <ArrowUpRight size={12}/></button></footer>
    {panel && <InfoDialog panel={panel} onClose={() => setPanel(null)}/>}
  </>;
}
function InfoDialog({ panel, onClose }) {
  const ref = React.useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  return <dialog ref={ref} onCancel={onClose} onClick={e => { if (e.target === ref.current) onClose(); }}><button className="close-button" aria-label="Close information" onClick={onClose}><X size={19}/></button><div className="eyebrow">STILL / TEAM A4</div><h2>{panel === 'about' ? 'A better feel for your study space.' : 'A first look. With fake data.'}</h2><p>Still is a student concept for a desk lamp that brings lighting, room temperature, and sound readings into one place. It helps you notice the environment around you while you study.</p><p>This frontend prototype uses a model based on the team’s device sketch. All sensor readings are simulated. Brightness changes the 3D light and the estimated desk illuminance; room controls change sample values only.</p><p>The labels and presets illustrate the concept, not personalized or validated learning recommendations. There is no hardware connection, backend, or data collection. The session timer resets when you reload.</p><button className="session-button" onClick={onClose}>Back to your space <ArrowUpRight size={16}/></button></dialog>;
}
createRoot(document.getElementById('root')).render(<App/>);
