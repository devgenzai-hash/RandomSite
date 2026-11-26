import { useEffect } from "react";
import { useWorld } from "../state/store";

const KONAMI = [
  "ArrowUp", "ArrowUp",
  "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight",
  "ArrowLeft", "ArrowRight",
  "b", "a",
];

/**
 * Wires keyboard easter eggs:
 *  - V          : reroll the universe
 *  - Konami     : toggle void mode (color inversion via post)
 *  - type "veil": pulse a calamity
 */
export function useEasterEggs() {
  const reroll = useWorld((s) => s.reroll);
  const toggleVoid = useWorld((s) => s.toggleVoid);
  const pulseCalamity = useWorld((s) => s.pulseCalamity);

  useEffect(() => {
    let konami: string[] = [];
    let typed = "";
    let typedClearTimer: number | undefined;

    const onKey = (e: KeyboardEvent) => {
      // Ignore inputs
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      // V → reroll
      if (e.key === "v" || e.key === "V") {
        reroll();
      }

      // Konami
      const expected = KONAMI[konami.length];
      if (e.key === expected || e.key.toLowerCase() === expected) {
        konami.push(e.key);
        if (konami.length === KONAMI.length) {
          toggleVoid();
          konami = [];
        }
      } else {
        konami = [];
      }

      // typed phrase
      if (/^[a-zA-Z]$/.test(e.key)) {
        typed = (typed + e.key.toLowerCase()).slice(-8);
        if (typed.endsWith("veil")) pulseCalamity(2200);
        window.clearTimeout(typedClearTimer);
        typedClearTimer = window.setTimeout(() => (typed = ""), 1200);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reroll, toggleVoid, pulseCalamity]);
}
