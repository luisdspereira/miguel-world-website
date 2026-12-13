import { useEffect, useState } from "react";
import { useRevalidator } from "react-router";
import { countdownUnits, launch, secondsRemaining } from "../launch";

const date = new Date(launch.date);
const day = date.toLocaleDateString("pt-PT", {
  timeZone: launch.timeZone, dateStyle: "long",
});
const hour = date.toLocaleTimeString("pt-PT", {
  timeZone: launch.timeZone, timeStyle: "short",
});

function Jungle({ jumping }: { jumping: boolean }) {
  return (
    <div className="jungle" aria-hidden="true">
      <div className="clouds" />
      <div className="canopy far" />
      <div className="canopy near" />
      <div className="plants left" />
      <div className="plants right" />
      <div className={jumping ? "player jumping" : "player"}>
        <div className="miguel" />
        <div className="banana" />
      </div>
      <div className="ground" />
    </div>
  );
}

function Timer({ seconds }: { seconds: number | null }) {
  return (
    <>
      <div className="timer" role="timer" aria-label="Tempo até ao lançamento">
        {countdownUnits(seconds ?? 0).map(({ label, value }) => (
          <div className="unit" key={label}>
            <span className="number">{seconds === null ? "--" : String(value).padStart(2, "0")}</span>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <time dateTime={launch.date}>
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
          <path fillRule="evenodd" d="M1 2h3V0h2v2h4V0h2v2h3v13H1zM3 6v7h10V6zM5 8h2v2H5zm4 0h2v2H9z"/>
        </svg>
        {day} às {hour}
      </time>
      <p className="details">Hora de Lisboa <span>•</span> Android e Web</p>
    </>
  );
}

function LaunchActions({ apkAvailable }: { apkAvailable: boolean }) {
  return (
    <div className="actions">
      {apkAvailable ? (
        <a href={launch.apk} download>Descarregar APK para Android</a>
      ) : (
        <span>APK para Android em breve</span>
      )}
      <a href={launch.web}>Jogar no navegador</a>
    </div>
  );
}

type Props = { launched: boolean; apkAvailable: boolean };

export function Countdown({ launched, apkAvailable }: Props) {
  // Never bake a stale countdown into the pre-rendered HTML.
  const [seconds, setSeconds] = useState<number | null>(launched ? 0 : null);
  const [paused, setPaused] = useState(false);
  const [startedBeforeLaunch, setStartedBeforeLaunch] = useState(false);
  const { revalidate } = useRevalidator();
  const live = seconds === 0;

  useEffect(() => {
    if (paused || live) return;
    function tick() {
      const remaining = secondsRemaining(Date.now());
      setSeconds(remaining);
      if (remaining > 0) setStartedBeforeLaunch(true);
      // A newer static build could include the APK by launch time.
      else void revalidate();
    }
    tick();
    const interval = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [paused, live, revalidate]);

  return (
    <main className={paused ? "scene paused" : "scene"}>
      <Jungle jumping={live && startedBeforeLaunch} />
      <div className="hud">
        <div className="hearts" aria-hidden="true" />
        <button
          type="button"
          className="pause"
          aria-label={`${paused ? "Retomar" : "Pausar"} animações${live ? "" : " e contagem"}`}
          onClick={() => setPaused(!paused)}
        >
          <span aria-hidden="true" />
        </button>
      </div>
      <div className="content">
        <h1>Miguel <span>World</span></h1>
        <p className="intro" role="status">
          {live ? "A aventura começa agora!" : "A aventura começa em"}
        </p>
        {live ? <LaunchActions apkAvailable={apkAvailable} /> : <Timer seconds={seconds} />}
      </div>
    </main>
  );
}
