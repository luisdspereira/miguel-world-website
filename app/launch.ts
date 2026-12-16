export const launch = {
  date: "2026-12-18T00:00:00+00:00",
  timeZone: "Europe/Lisbon",
  androidEnabled: false,
  apk: "/downloads/MiguelWorld-1.0.1.apk",
  web: "/play/",
};

const target = Date.parse(launch.date);

export function secondsRemaining(now: number) {
  return Math.max(0, Math.ceil((target - now) / 1000));
}

export function countdownUnits(seconds: number) {
  return [
    { label: "Dias", value: Math.floor(seconds / 86400) },
    { label: "Horas", value: Math.floor(seconds / 3600) % 24 },
    { label: "Minutos", value: Math.floor(seconds / 60) % 60 },
    { label: "Segundos", value: seconds % 60 },
  ];
}
