import { useEffect, useState } from "react";
import { useRevalidator, useSearchParams } from "react-router";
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
      <p className="details">Android e Web</p>
    </>
  );
}

type Availability = { apkAvailable: boolean; webAvailable: boolean };

function LaunchActions({ apkAvailable, webAvailable }: Availability) {
  return (
    <div className="actions">
      {apkAvailable ? (
        <a href={launch.apk} download>Descarregar APK para Android</a>
      ) : (
        <span>APK para Android em breve</span>
      )}
      {webAvailable ? (
        <a href={launch.web}>Jogar no navegador</a>
      ) : (
        <span>Versão web em breve</span>
      )}
    </div>
  );
}

type Props = Availability & { launched: boolean };

export function Countdown({ launched, ...availability }: Props) {
  // Never bake a stale countdown into the pre-rendered HTML.
  const [seconds, setSeconds] = useState<number | null>(launched ? 0 : null);
  const [paused, setPaused] = useState(false);
  const [startedBeforeLaunch, setStartedBeforeLaunch] = useState(false);
  const { revalidate } = useRevalidator();
  const [searchParams] = useSearchParams();
  const [preview, setPreview] = useState(false);
  const live = preview || seconds === 0;

  // The static HTML is shared by all URLs. Apply the preview after hydration.
  useEffect(() => {
    setPreview(searchParams.get("preview") === "1");
  }, [searchParams]);

  useEffect(() => {
    if (paused || live) return;
    function tick() {
      const remaining = secondsRemaining(Date.now());
      setSeconds(remaining);
      if (remaining > 0) setStartedBeforeLaunch(true);
      // Check for new release files when the countdown ends.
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
      <Jungle jumping={seconds === 0 && startedBeforeLaunch} />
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
        {live ? <LaunchActions {...availability} /> : <Timer seconds={seconds} />}
      </div>
    </main>
  );
}
