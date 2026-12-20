import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Heart,
  X,
  Gauge,
  Timer,
  Zap,
  Maximize,
  Minimize,
  GitCompareArrows,
} from "lucide-react";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/700.css";
import "@fontsource/barlow-condensed/700-italic.css";
import "@fontsource/orbitron/900.css";
const Studio = lazy(() => import("./Studio"));
export const cars = [
  {
    id: "aventador",
    make: "Lamborghini",
    name: "Aventador",
    variant: "LP 700-4",
    power: 700,
    time: "2.9",
    speed: 350,
    engine: "6.5 L V12",
    drive: "AWD",
    color: "#ffb800",
    uv: 24,
  },
  {
    id: "458",
    make: "Ferrari",
    name: "458 Italia",
    variant: "F142",
    power: 570,
    time: "3.4",
    speed: 325,
    engine: "4.5 L V8",
    drive: "RWD",
    color: "#ef1d21",
    uv: -1,
  },
  {
    id: "992-gt3rs",
    make: "Porsche",
    name: "911 GT3 RS",
    variant: "992",
    power: 525,
    time: "3.2",
    speed: 296,
    engine: "4.0 L Flat-6",
    drive: "RWD",
    color: "#ebedf1",
    uv: 5,
  },
  {
    id: "r35",
    make: "Nissan",
    name: "GT-R",
    variant: "R35 NISMO",
    power: 600,
    time: "2.7",
    speed: 315,
    engine: "3.8 L V6 Turbo",
    drive: "AWD",
    color: "#1268ed",
    uv: 8,
  },
  {
    id: "m4",
    make: "BMW",
    name: "M4",
    variant: "Competition",
    power: 510,
    time: "3.9",
    speed: 290,
    engine: "3.0 L I6 Turbo",
    drive: "RWD",
    color: "#008750",
    uv: 24,
  },
];
function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 54 36" width="50" fill="currentColor">
        <path d="M0 2h11l10 20L39 2h14L23 35h-7zM16 2h18L22 15z" />
      </svg>
      VELOCE
    </span>
  );
}
function App() {
  const [index, setIndex] = useState(0),
    [panel, setPanel] = useState(""),
    [wide, setWide] = useState(false);
  const [saved, setSaved] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem("veloce-saved") || "[]"),
  );
  const active = cars[index],
    liked = saved.includes(index),
    rail = useRef<HTMLDivElement>(null);
  function select(i: number) {
    setIndex((i + 5) % 5);
    setPanel("");
  }
  function favorite() {
    const next = liked ? saved.filter((i) => i !== index) : [...saved, index];
    setSaved(next);
    localStorage.setItem("veloce-saved", JSON.stringify(next));
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel("");
      if (
        !panel &&
        e.key.startsWith("Arrow") &&
        ["Right", "Left"].includes(e.key.slice(5))
      )
        select(index + (e.key === "ArrowRight" ? 1 : -1));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [index, panel]);
  useEffect(() => {
    const el = rail.current;
    if (el)
      el.scrollTo({
        left:
          (el.children[index] as HTMLElement).offsetLeft -
          el.clientWidth / 2 +
          (el.children[index] as HTMLElement).offsetWidth / 2,
        behavior: "smooth",
      });
  }, [index]);
  useEffect(() => {
    const toggle = () => setWide(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", toggle);
    return () => document.removeEventListener("fullscreenchange", toggle);
  }, []);
  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.fullscreenEnabled)
      document.documentElement.requestFullscreen().catch(() => setWide(!wide));
    else setWide(!wide);
  }
  function tile(i: number) {
    const c = cars[i];
    return (
      <button
        className={"tile " + (index === i ? "selected" : "")}
        key={i}
        onClick={() => select(i)}
        aria-pressed={i === index}
      >
        <img src={`/${c.id}.jpg`} alt="" />
        <span className="num">0{i + 1}</span>
        <div>
          <small>{c.make}</small>
          <strong>
            {c.name}
            {i === 4 ? " Competition" : ""}
          </strong>
        </div>
      </button>
    );
  }
  return (
    <main className={wide && !document.fullscreenEnabled ? "focus" : ""}>
      <header>
        <button onClick={() => select(0)} aria-label="Veloce home">
          <Logo />
        </button>
        <nav>
          <button className="current" onClick={() => setPanel("")}>
            Showroom
          </button>
          <button onClick={() => setPanel("Compare")}>
            <GitCompareArrows className="mobileIcon" size={19} />
            Compare
          </button>
          <button onClick={() => setPanel("Favorites")}>
            Favorites{saved.length > 0 && ` (${saved.length})`}
          </button>
        </nav>
        <button
          className="screen"
          onClick={fullscreen}
          aria-label="Toggle fullscreen"
        >
          {wide ? <Minimize size={20} /> : <Maximize size={20} />}
        </button>
      </header>
      <section className="hero">
        <div className="scene" key={index}>
          <img
            className={"photo car" + index}
            src={`/${active.id}.jpg`}
            alt={`${active.make} ${active.name}`}
            onClick={() => setPanel("3D")}
          />
        </div>
        <div className="details" key={active.name}>
          <div className="make">{active.make}</div>
          <h1>{active.name}</h1>
          <div className="variant">{active.variant}</div>
          <div className="stats">
            {[
              [Zap, "Power", active.power, "HP"],
              [Timer, "0–100 km/h", active.time, "s"],
              [Gauge, "Top speed", active.speed, "km/h"],
            ].map(([Icon, label, value, unit]: any) => (
              <div key={label}>
                <div className="key">
                  <Icon size={17} />
                  {label}
                </div>
                <b>{value}</b> <span>{unit}</span>
              </div>
            ))}
          </div>
          <div className="actions">
            <button className="primary" onClick={() => setPanel("3D")}>
              <Box size={21} />
              View in 3D
            </button>
            <button
              className={"circle heart " + (liked ? "liked" : "")}
              aria-pressed={liked}
              aria-label={liked ? "Remove from favorites" : "Save to favorites"}
              onClick={favorite}
            >
              <Heart size={21} fill={liked ? "currentColor" : "none"} />
            </button>
          </div>
        </div>
        <div className="pagination">
          <button
            className="circle"
            aria-label="Previous car"
            onClick={() => select(index - 1)}
          >
            <ArrowLeft />
          </button>
          <button
            className="circle"
            aria-label="Next car"
            onClick={() => select(index + 1)}
          >
            <ArrowRight />
          </button>
          <b>0{index + 1}</b>
          <div className="track">
            <i style={{ width: (index + 1) * 20 + "%" }} />
          </div>
          05
        </div>
      </section>
      <div className="rail" ref={rail}>
        {cars.map((_, i) => tile(i))}
      </div>
      {panel && (
        <div
          className="overlay"
          role="dialog"
          aria-modal="true"
          aria-label={panel}
          onClick={() => setPanel("")}
        >
          <section
            className={"modal " + (panel === "3D" ? "studio" : "")}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              autoFocus
              className="circle close"
              aria-label="Close"
              onClick={() => setPanel("")}
            >
              <X />
            </button>
            {panel === "3D" ? (
              <Suspense fallback={<p>Loading studio…</p>}>
                <Studio car={active} />
              </Suspense>
            ) : (
              <>
                <h2>{panel}</h2>
                {panel === "Favorites" ? (
                  saved.length ? (
                    <div className="favorites">{saved.map(tile)}</div>
                  ) : (
                    <p>
                      Tap the heart beside View in 3D to save your favorite cars
                      here.
                    </p>
                  )
                ) : (
                  <div className="compare">
                    <table>
                      <thead>
                        <tr>
                          <th>Model</th>
                          <th>Engine</th>
                          <th>Power</th>
                          <th>0–100 km/h</th>
                          <th>Top speed</th>
                          <th>Drive</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cars.map((c, i) => (
                          <tr key={i} onClick={() => select(i)}>
                            <td>
                              <button>
                                {c.make} {c.name}
                              </button>
                            </td>
                            <td>{c.engine}</td>
                            <td>{c.power} HP</td>
                            <td>{c.time} s</td>
                            <td>{c.speed} km/h</td>
                            <td>{c.drive}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
export default App;
