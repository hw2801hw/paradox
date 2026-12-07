import { useCallback, useEffect, useRef, useState } from "react";
import { Game } from "./game/engine";
import type { Snap } from "./game/engine";
import { sfx } from "./game/sfx";
import { Hud } from "./ui/Hud";
import { GameOver, PauseMenu, Scoreboard, Shop, StartScreen } from "./ui/Panels";

function useScale() {
  const [s, setS] = useState(1);
  useEffect(() => {
    const f = () => setS(Math.max(0.55, Math.min(1.6, Math.min(window.innerWidth / 1000, window.innerHeight / 460))));
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return s;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [snap, setSnap] = useState<Snap | null>(null);
  const [screen, setScreen] = useState<"menu" | "play">("menu");
  const [hero, setHero] = useState("jin");
  const [score, setScore] = useState(false);
  const [shop, setShop] = useState(false);
  const [menu, setMenu] = useState(false);
  const [tips, setTips] = useState(false);
  const s = useScale();
  const heroRef = useRef(hero);
  heroRef.current = hero;
  const screenRef = useRef(screen);
  screenRef.current = screen;

  if (!gameRef.current) {
    gameRef.current = new Game();
    gameRef.current.setup("jin");
  }
  const game = gameRef.current;
  (window as unknown as { __game?: Game }).__game = game;

  useEffect(() => {
    game.attach(canvasRef.current!);
    const iv = setInterval(() => setSnap(game.snapshot()), 66);
    setSnap(game.snapshot());
    const down = (e: KeyboardEvent) => {
      if (e.code === "Tab") {
        e.preventDefault();
        if (screenRef.current === "play") setScore((v) => !v);
        return;
      }
      if (screenRef.current !== "play") return;
      if (e.code === "Escape" || e.code === "KeyP") {
        setMenu((v) => !v);
        return;
      }
      if (e.code === "KeyV") {
        setShop((v) => !v);
        return;
      }
      if (e.repeat) {
        game.handleKey(e.code, true);
        return;
      }
      if (game.handleKey(e.code, true)) e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      game.handleKey(e.code, false);
    };
    const blur = () => {
      game.input.attack = false;
      game.input.kx = 0;
      game.input.ky = 0;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    const ctx = (e: Event) => e.preventDefault();
    window.addEventListener("contextmenu", ctx);
    return () => {
      clearInterval(iv);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      window.removeEventListener("contextmenu", ctx);
      game.detach();
    };
  }, [game]);

  // pause when a modal is open
  useEffect(() => {
    game.paused = menu;
  }, [menu, game]);

  const pick = useCallback(
    (id: string) => {
      setHero(id);
      game.setup(id);
      sfx.unlock();
      sfx.play("ui", 0);
    },
    [game]
  );

  const start = () => {
    game.setup(heroRef.current);
    game.start();
    setScreen("play");
    setScore(false);
    setShop(false);
    setMenu(false);
    setTips(true);
    setTimeout(() => setTips(false), 14000);
  };
  const restart = () => {
    setMenu(false);
    start();
  };
  const toMenu = () => {
    setMenu(false);
    setScore(false);
    setShop(false);
    game.setup(heroRef.current);
    setScreen("menu");
  };

  const dead = snap ? !snap.me.alive && snap.phase === "playing" : false;

  return (
    <div style={{ position: "fixed", inset: 0, background: "#0a1410", overflow: "hidden" }}>
      <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, filter: dead ? "grayscale(.85) brightness(.85)" : undefined, transition: "filter .4s" }} />
      {snap && screen === "play" && (
        <>
          <Hud
            game={game}
            snap={snap}
            s={s}
            tips={tips}
            onScore={() => setScore((v) => !v)}
            onShop={() => setShop(true)}
            onMenu={() => setMenu(true)}
          />
          {score && <Scoreboard snap={snap} onClose={() => setScore(false)} />}
          {shop && <Shop game={game} snap={snap} onClose={() => setShop(false)} />}
          {menu && <PauseMenu game={game} onResume={() => setMenu(false)} onRestart={restart} onExit={toMenu} />}
          {snap.overShow && <GameOver snap={snap} onAgain={restart} onMenu={toMenu} />}
        </>
      )}
      {screen === "menu" && <StartScreen hero={hero} onPick={pick} onStart={start} />}
    </div>
  );
}
