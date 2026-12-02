import { useEffect, useState } from "react";
import Envelope from "./components/Envelope.jsx";
import Invitation from "./components/Invitation.jsx";
import MusicPlayer from "./components/MusicPlayer.jsx";
import Particles from "./components/Particles.jsx";
import { decorations } from "./content.js";

export default function App() {
  const [phase, setPhase] = useState("closed");
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [motionForced, setMotionForced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = () => setReducedMotion(media.matches);

    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (phase !== "opening") return undefined;

    const reduceMotion =
      !motionForced &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const timer = window.setTimeout(
      () => setPhase("open"),
      reduceMotion ? 350 : 1950
    );
    return () => window.clearTimeout(timer);
  }, [phase, motionForced]);

  const handleOpen = () => {
    setPhase((current) => (current === "closed" ? "opening" : current));
  };

  return (
    <main
      className={`experience experience--${phase}${
        motionForced ? " experience--motion" : ""
      }`}
    >
      <div className="ambient" aria-hidden="true" />
      <div className="balloons" aria-hidden="true">
        <img className="balloons__left" src={decorations.balloon} alt="" />
        <img className="balloons__right" src={decorations.balloon} alt="" />
      </div>
      <Invitation revealed={phase !== "closed"} />
      <Particles />
      <MusicPlayer phase={phase} />
      {phase !== "open" && (
        <Envelope opening={phase === "opening"} onOpen={handleOpen} />
      )}

      {reducedMotion && !motionForced && (
        <button
          type="button"
          className="motion-toggle"
          onClick={() => setMotionForced(true)}
        >
          Enable motion
        </button>
      )}
    </main>
  );
}
