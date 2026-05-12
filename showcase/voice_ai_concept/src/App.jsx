import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Mic, MicOff, Trash2, Radio } from 'lucide-react';
import './App.css';

// ─── ENTITY EXTRACTOR ────────────────────────────────────────────────────────
// Runs purely in the browser — no API, no backend.

const THREAT_WORDS = ['contact', 'enemy', 'hostile', 'fire', 'attack', 'weapon', 'armed', 'threat', 'danger', 'explosive', 'ied', 'sniper', 'ambush'];
const CLEAR_WORDS = ['clear', 'secure', 'safe', 'all clear', 'no contact', 'friendly', 'civilian'];
const UNIT_NAMES = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf', 'hotel', 'india', 'juliet', 'kilo', 'lima', 'mike', 'november', 'oscar', 'papa', 'quebec', 'romeo', 'sierra', 'tango', 'uniform', 'victor', 'whiskey', 'xray', 'yankee', 'zulu'];
const DIRECTIONS = ['north', 'south', 'east', 'west', 'northeast', 'northwest', 'southeast', 'southwest'];

function extractEntities(text) {
  const lower = text.toLowerCase();
  const entities = [];

  // Grid refs / numbers
  const numbers = text.match(/\b\d[\d\s]{0,6}\d\b/g) || [];
  numbers.forEach(n => entities.push({ type: 'number', label: `Grid ${n.trim()}`, icon: '📍' }));

  // Directions with distance
  DIRECTIONS.forEach(d => {
    if (lower.includes(d)) {
      const regex = new RegExp(`(\\d+)\\s*(km|meters?|m|klicks?)?\\s*(${d})|${d}`, 'i');
      const match = text.match(regex);
      entities.push({ type: 'location', label: match?.[1] ? `${match[1]}${match[2] || ''} ${d}` : d.toUpperCase(), icon: '🧭' });
    }
  });

  // Unit callsigns
  UNIT_NAMES.forEach(u => {
    if (lower.includes(u)) {
      entities.push({ type: 'unit', label: u.toUpperCase(), icon: '🪖' });
    }
  });

  // Threat keywords
  THREAT_WORDS.forEach(t => {
    if (lower.includes(t)) {
      entities.push({ type: 'threat', label: t.toUpperCase(), icon: '⚠️' });
    }
  });

  // Vehicle counts
  const vehicles = text.match(/(\d+)\s*(vehicle|truck|car|tank|apc|helicopter|drone)s?/gi) || [];
  vehicles.forEach(v => entities.push({ type: 'threat', label: v.toUpperCase(), icon: '🚗' }));

  // Deduplicate
  return entities.filter((e, i, arr) => arr.findIndex(x => x.label === e.label) === i).slice(0, 8);
}

function classifyCard(text, entities) {
  const lower = text.toLowerCase();
  const hasThreat = THREAT_WORDS.some(w => lower.includes(w)) || entities.some(e => e.type === 'threat');
  const hasClear = CLEAR_WORDS.some(w => lower.includes(w));
  if (hasThreat) return 'threat';
  if (hasClear) return 'clear';
  if (entities.length > 0) return 'intel';
  return 'unknown';
}

// ─── VOICE WAVE ──────────────────────────────────────────────────────────────

function VoiceWave({ active }) {
  return (
    <div className="wave-container">
      {[...Array(50)].map((_, i) => (
        <motion.div
          key={i}
          className="wave-bar"
          animate={active
            ? { height: [3, Math.random() * 48 + 6, 3], opacity: [0.5, 1, 0.5] }
            : { height: 3, opacity: 0.2 }
          }
          transition={active
            ? { duration: 0.4 + Math.random() * 0.6, repeat: Infinity, delay: i * 0.025, ease: 'easeInOut' }
            : { duration: 0.3 }
          }
        />
      ))}
    </div>
  );
}

// ─── INTEL CARD ──────────────────────────────────────────────────────────────

function IntelCard({ card }) {
  const typeLabel = { threat: 'THREAT', clear: 'ALL CLEAR', intel: 'INTEL', unknown: 'LOGGED' }[card.classification];

  return (
    <motion.div
      className={`intel-card ${card.classification}`}
      initial={{ opacity: 0, x: -20, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.25 }}
    >
      <div className="intel-card-header">
        <span className={`intel-type ${card.classification}`}>{typeLabel}</span>
        <span className="intel-time">{card.time}</span>
      </div>
      <p className="intel-raw">"{card.text}"</p>
      {card.entities.length > 0 && (
        <div className="entity-row">
          {card.entities.map((e, i) => (
            <span key={i} className={`entity-chip ${e.type}`}>
              {e.icon} {e.label}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}

// ─── CLOCK ───────────────────────────────────────────────────────────────────

function Clock() {
  const [t, setT] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setT(new Date()), 1000); return () => clearInterval(id); }, []);
  return <span>{t.toLocaleTimeString('en-GB', { hour12: false })} · WAW</span>;
}

// ─── SAMPLE PHRASES ──────────────────────────────────────────────────────────

const SAMPLES = [
  'Bravo team, contact north. Three vehicles approaching grid 4 7.',
  'Alpha, all clear. Sector secured. No hostiles.',
  'Delta reporting two enemy armed at northeast corner.',
  'Charlie, we have a civilian vehicle 2 km south. Friendly.',
  'Contact! Sniper fire from the east. Echo needs backup.',
];

// ─── APP ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [lastFinal, setLastFinal] = useState('');
  const [cards, setCards] = useState([]);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef(null);

  const addCard = useCallback((text) => {
    if (!text.trim()) return;
    const entities = extractEntities(text);
    const classification = classifyCard(text, entities);
    const now = new Date();
    const time = now.toLocaleTimeString('en-GB', { hour12: false });
    setCards(prev => [{ id: Date.now(), text, entities, classification, time }, ...prev]);
    setLastFinal(text);
    setInterim('');
  }, []);

  const startListening = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { setSupported(false); return; }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onresult = (e) => {
      let interimText = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) { addCard(t); }
        else { interimText += t; }
      }
      setInterim(interimText);
    };

    rec.onerror = () => { setListening(false); setInterim(''); };
    rec.onend = () => { setListening(false); setInterim(''); };

    recognitionRef.current = rec;
    rec.start();
    setListening(true);
    setInterim('');
  }, [addCard]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
    setInterim('');
  }, []);

  const handleTransmit = () => {
    if (listening) stopListening();
    else startListening();
  };

  // Inject a sample phrase as if it were spoken
  const injectSample = (text) => {
    setInterim(text);
    setTimeout(() => addCard(text), 600);
  };

  const threatCount = cards.filter(c => c.classification === 'threat').length;
  const clearCount = cards.filter(c => c.classification === 'clear').length;

  return (
    <div>
      {/* TOPBAR */}
      <header className="topbar">
        <div className="logo">
          <Shield size={16} />
          TACTICAL VOICE INTEL
        </div>
        <div className="top-meta">
          {listening
            ? <><span className="dot red" /> TRANSMITTING</>
            : <><span className="dot green" /> STANDBY</>}
          <Clock />
        </div>
      </header>

      <div className="app">
        {/* ── LEFT ── */}
        <div className="left">

          {/* TRANSMIT ZONE */}
          <div className="transmit-zone">
            <p className="status-line">
              {listening
                ? <><span className="dot red" /> Recording — speak clearly</>
                : <><span className="dot green" /> Ready — press to transmit</>}
            </p>

            <VoiceWave active={listening} />

            <button className={`transmit-btn ${listening ? 'listening' : ''}`} onClick={handleTransmit}>
              {listening ? <MicOff size={26} /> : <Mic size={26} />}
              {listening ? 'STOP' : 'TRANSMIT'}
            </button>

            <div className={`transcript-box ${(interim || lastFinal) ? 'has-text' : ''}`}>
              {interim
                ? <><span className="transcript-interim">{interim}</span> <span style={{ opacity: 0.4 }}>●</span></>
                : lastFinal || <span>Awaiting transmission…</span>
              }
            </div>

            {!supported && (
              <p style={{ color: 'var(--red)', fontSize: 12 }}>
                ⚠ Speech API not supported. Use Chrome or Edge.
              </p>
            )}

            <p className="hint">
              {listening ? 'Speak — entities extracted automatically' : 'Chrome / Edge required for voice input'}
            </p>
          </div>

          {/* INTEL FEED */}
          <div className="intel-feed">
            <div className="feed-label">
              <span>Intel Feed — {cards.length} entries</span>
              {cards.length > 0 && (
                <button className="clear-btn" onClick={() => { setCards([]); setLastFinal(''); }}>
                  <Trash2 size={10} style={{ display: 'inline', marginRight: 4 }} />
                  CLEAR
                </button>
              )}
            </div>

            {cards.length === 0 && (
              <div className="empty-state">
                <Radio size={28} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.3 }} />
                No intel logged yet.<br />Press TRANSMIT and speak,<br />or click a sample phrase →
              </div>
            )}

            <AnimatePresence>
              {cards.map(card => <IntelCard key={card.id} card={card} />)}
            </AnimatePresence>
          </div>
        </div>

        {/* ── RIGHT ── */}
        <div className="right">

          {/* STATS */}
          <div className="right-section">
            <p className="right-title">Session Stats</p>
            <div className="stats-grid">
              <div className="stat">
                <div className="stat-val">{cards.length}</div>
                <div className="stat-label">Transmissions</div>
              </div>
              <div className="stat">
                <div className="stat-val" style={{ color: 'var(--red)' }}>{threatCount}</div>
                <div className="stat-label">Threats Detected</div>
              </div>
              <div className="stat">
                <div className="stat-val" style={{ color: 'var(--green)' }}>{clearCount}</div>
                <div className="stat-label">All-Clears</div>
              </div>
              <div className="stat">
                <div className="stat-val" style={{ color: 'var(--blue)' }}>
                  {cards.reduce((a, c) => a + c.entities.length, 0)}
                </div>
                <div className="stat-label">Entities Extracted</div>
              </div>
            </div>
          </div>

          {/* SAMPLE COMMANDS */}
          <div className="right-section">
            <p className="right-title">Sample Field Commands</p>
            <p style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 10 }}>
              Click to simulate a transmission:
            </p>
            {SAMPLES.map((s, i) => (
              <div key={i} className="sample-cmd" onClick={() => injectSample(s)}>
                "{s}"
              </div>
            ))}
          </div>

          {/* ENTITY LEGEND */}
          <div className="right-section">
            <p className="right-title">Entity Recognition</p>
            {[
              { color: 'var(--red)', label: 'Threat Keywords', examples: 'contact, enemy, fire, sniper…' },
              { color: 'var(--green)', label: 'Unit Callsigns', examples: 'Alpha, Bravo, Charlie…' },
              { color: 'var(--blue)', label: 'Grid / Location', examples: 'directions, distances…' },
              { color: 'var(--amber)', label: 'Numbers / Grids', examples: 'grid refs, counts…' },
            ].map(item => (
              <div key={item.label} className="legend-item">
                <div className="legend-dot" style={{ background: item.color }} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{item.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>{item.examples}</div>
                </div>
              </div>
            ))}
          </div>

          {/* HOW IT WORKS */}
          <div className="right-section">
            <p className="right-title">How It Works</p>
            {[
              { n: 1, text: <><strong>Voice Input</strong> captured via browser mic (Web Speech API)</> },
              { n: 2, text: <><strong>Entity Extraction</strong> runs locally — no cloud, no API key</> },
              { n: 3, text: <><strong>Classification</strong> assigns THREAT / CLEAR / INTEL priority</> },
              { n: 4, text: <><strong>Intel Card</strong> structured and ready for C2 integration</> },
            ].map(s => (
              <div key={s.n} className="step">
                <div className="step-num">{s.n}</div>
                <div className="step-text">{s.text}</div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
