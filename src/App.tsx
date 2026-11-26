import { useEffect, useState } from "react";
import { Scene } from "./scene/Scene";
import { Overlay } from "./ui/Overlay";
import { Cursor } from "./ui/Cursor";
import { useWorld } from "./state/store";
import { useEasterEggs } from "./easter/eggs";

export default function App() {
  const setScroll = useWorld((s) => s.setScroll);
  const [ready, setReady] = useState(false);
  useEasterEggs();

  // Scroll → normalized 0..1
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const v = max <= 0 ? 0 : window.scrollY / max;
      setScroll(Math.min(1, Math.max(0, v)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [setScroll]);

  // Veil lifts shortly after first paint
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 900);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <Scene />
      <Overlay />
      <Cursor />
      <div className="scroll-spacer" aria-hidden />
      <div className={`veil-loader${ready ? " hide" : ""}`}>LIFTING THE VEIL…</div>
    </>
  );
}
