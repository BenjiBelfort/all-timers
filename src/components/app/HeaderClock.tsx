import { useEffect, useState } from "react";

function getCurrentTime(): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date());
}

export default function HeaderClock() {
  const [time, setTime] = useState(getCurrentTime());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTime(getCurrentTime());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="font-timer text-2xl tabular-nums sm:text-3xl">
      {time}
    </div>
  );
}