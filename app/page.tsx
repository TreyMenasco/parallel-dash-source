'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Play, RotateCcw, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

type GameState = 'start' | 'playing' | 'gameover';
type Obstacle = { id: number; lane: 0 | 1; x: number; passed: boolean };
const PLAYER_X = 13;

export default function Home() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [lane, setLane] = useState<0 | 1>(0);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const laneRef = useRef<0 | 1>(0);
  const scoreRef = useRef(0);
  const stateRef = useRef<GameState>('start');
  const obstaclesRef = useRef<Obstacle[]>([]);
  const lastTime = useRef(0);
  const spawnTimer = useRef(0);
  const nextId = useRef(1);

  const changeLane = useCallback((next: 0 | 1) => {
    if (stateRef.current !== 'playing') return;
    laneRef.current = next;
    setLane(next);
  }, []);

  const startGame = useCallback(() => {
    laneRef.current = 0;
    scoreRef.current = 0;
    obstaclesRef.current = [];
    spawnTimer.current = 0.75;
    lastTime.current = performance.now();
    stateRef.current = 'playing';
    setLane(0);
    setScore(0);
    setObstacles([]);
    setGameState('playing');
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') event.preventDefault();
      if (event.key === 'ArrowUp') changeLane(0);
      if (event.key === 'ArrowDown') changeLane(1);
      if ((event.key === 'Enter' || event.key === ' ') && stateRef.current !== 'playing') startGame();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [changeLane, startGame]);

  useEffect(() => {
    if (gameState !== 'playing') return;
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - lastTime.current) / 1000, 0.05);
      lastTime.current = now;
      spawnTimer.current -= dt;
      const speed = Math.min(31 + scoreRef.current * 0.45, 54);
      let next = obstaclesRef.current.map((item) => ({ ...item, x: item.x - speed * dt }));
      if (spawnTimer.current <= 0) {
        next.push({ id: nextId.current++, lane: Math.random() > 0.5 ? 1 : 0, x: 105, passed: false });
        spawnTimer.current = Math.max(0.82, 1.48 - scoreRef.current * 0.018) + Math.random() * 0.3;
      }
      let gained = 0;
      next = next.map((item) => {
        if (!item.passed && item.x < PLAYER_X - 4) { gained += 1; return { ...item, passed: true }; }
        return item;
      }).filter((item) => item.x > -10);
      if (gained) { scoreRef.current += gained; setScore(scoreRef.current); }
      const hit = next.some((item) => item.lane === laneRef.current && item.x < PLAYER_X + 5 && item.x > PLAYER_X - 5);
      if (hit) {
        stateRef.current = 'gameover';
        setBest((current) => Math.max(current, scoreRef.current));
        setGameState('gameover');
        setObstacles(next);
        return;
      }
      obstaclesRef.current = next;
      setObstacles(next);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [gameState]);

  return (
    <main className="game-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <section className="game-wrap" aria-label="Parallel Dash arcade game">
        <header className="game-header">
          <div className="brand"><span className="brand-mark"><Zap size={18} fill="currentColor" /></span><span>PARALLEL<br />DASH</span></div>
          <div className="scoreboard" aria-live="polite">
            <div><span>SCORE</span><strong>{String(score).padStart(2, '0')}</strong></div>
            <div><span>BEST</span><strong>{String(best).padStart(2, '0')}</strong></div>
          </div>
        </header>
        <div className="arena">
          <div className="speed-lines" aria-hidden="true" />
          <div className="lane lane-top"><span className="lane-label">01</span></div>
          <div className="lane lane-bottom"><span className="lane-label">02</span></div>
          <div className="runner" style={{ top: lane === 0 ? '25%' : '75%' }} aria-label={`Player in lane ${lane + 1}`}>
            <span className="runner-glow" /><span className="runner-core"><Zap size={23} fill="currentColor" /></span>
          </div>
          {obstacles.map((item) => <div key={item.id} className="obstacle" style={{ left: `${item.x}%`, top: item.lane === 0 ? '25%' : '75%' }} aria-hidden="true"><span /><span /><span /></div>)}
          {gameState !== 'playing' && (
            <div className="overlay"><div className="overlay-card">
              <p className="eyebrow">{gameState === 'start' ? 'NEON GRID // SECTOR 7' : 'RUN TERMINATED'}</p>
              <h1>{gameState === 'start' ? <>STAY IN<br /><em>THE FLOW.</em></> : <>SYSTEM<br /><em>CRASH.</em></>}</h1>
              <p className="intro">{gameState === 'start' ? 'Switch between two parallel tracks. Dodge the incoming barriers. Keep moving.' : `You cleared ${score} obstacle${score === 1 ? '' : 's'}. The grid is ready for another run.`}</p>
              <Button onClick={startGame} className="play-button" size="lg">{gameState === 'start' ? <Play fill="currentColor" /> : <RotateCcw />}{gameState === 'start' ? 'START RUN' : 'PLAY AGAIN'}</Button>
              <p className="key-hint">PRESS <kbd>{gameState === 'start' ? 'ENTER' : 'SPACE'}</kbd> TO {gameState === 'start' ? 'START' : 'RESTART'}</p>
            </div></div>
          )}
        </div>
        <footer className="controls">
          <div><span className="control-title">SWITCH TRACKS</span><span className="control-copy">Use the arrow keys to move</span></div>
          <div className="key-buttons"><button onClick={() => changeLane(0)} aria-label="Move to top track"><ArrowUp /></button><button onClick={() => changeLane(1)} aria-label="Move to bottom track"><ArrowDown /></button></div>
          <span className={`status ${gameState === 'playing' ? 'live' : ''}`}><i />{gameState === 'playing' ? 'RUN ACTIVE' : 'SYSTEM READY'}</span>
        </footer>
      </section>
    </main>
  );
}
