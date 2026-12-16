import { statSync } from "node:fs";
import type { Route } from "./+types/home";
import { Countdown } from "../components/Countdown";
import { launch, secondsRemaining } from "../launch";

export function meta() {
  return [
    { title: "Miguel World | Android e Web" },
    {
      name: "description",
      content: "A aventura de Miguel na selva começa a 18 de dezembro de 2026. Joga no navegador ou descarrega o APK para Android.",
    },
  ];
}

export function loader() {
  const root = import.meta.env.DEV ? "public" : "build/client";
  function available(path: string) {
    const file = statSync(root + path, { throwIfNoEntry: false });
    return !!file?.isFile() && file.size > 0;
  }
  const gameFiles = [
    "index.html", "index.js", "index.wasm", "index.pck", "index.png",
    "index.audio.worklet.js", "index.audio.position.worklet.js",
  ];
  return {
    launched: secondsRemaining(Date.now()) === 0,
    apkAvailable: launch.androidEnabled && available(launch.apk),
    webAvailable: gameFiles.every((name) => available(launch.web + name)),
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return <Countdown {...loaderData} />;
}
