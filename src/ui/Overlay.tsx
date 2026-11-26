import { useEffect, useRef, useState } from "react";
import { useWorld } from "../state/store";
import { seedTag } from "../random/seed";

/**
 * Top-of-page HUD: brand mark, seed tag, reroll, tip.
 * Logo accepts 7 clicks → spawns bonus debris.
 */
export function Overlay() {
  const seed = useWorld((s) => s.seed);
  const reroll = useWorld((s) => s.reroll);
  const bump = useWorld((s) => s.bumpDebris);
  const voidMode = useWorld((s) => s.voidMode);
  const clickCount = useRef(0);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (!pulse) return;
    const t = setTimeout(() => setPulse(false), 250);
    return () => clearTimeout(t);
  }, [pulse]);

  const onLogo = () => {
    clickCount.current += 1;
    setPulse(true);
    if (clickCount.current >= 7) {
      bump();
      clickCount.current = 0;
    }
  };

  return (
    <div className="overlay">
      <header>
        <span
          className="brand clickable"
          onClick={onLogo}
          title="seven."
          style={{ transform: pulse ? "scale(1.05)" : "scale(1)" }}
        >
          VOID·VEIL
        </span>
        <span className="seed">
          SEED · {seedTag(seed)}{voidMode ? " · VOID" : ""}
        </span>
      </header>

      <footer>
        <span>SCROLL · TO · DESCEND</span>
        <button className="clickable" onClick={() => reroll()}>
          REROLL  [V]
        </button>
        <span>NOTHING · IS · FIXED</span>
      </footer>
    </div>
  );
}
