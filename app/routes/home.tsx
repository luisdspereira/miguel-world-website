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
  const file = statSync(root + launch.apk, { throwIfNoEntry: false });
  return {
    launched: secondsRemaining(Date.now()) === 0,
    apkAvailable: !!file?.isFile() && file.size > 0,
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return <Countdown {...loaderData} />;
}
