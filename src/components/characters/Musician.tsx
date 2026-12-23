import { Art } from "@/components/theatre/Stage";
import { type Mood, Penguin, type Who } from "./Penguin";
/** A penguin and the instrument it will not be parted from. Feet at the origin. */
export function Musician({ who, mood, look = 0, set }: { who: Who; mood: Mood; look?: number; set(el: HTMLDivElement | null): void }) {
  switch (who) {
    case "waddles": return <><Penguin ref={set} who="waddles" mood={mood} look={look} /><Art name="i-piano" y={56} s={1.02} /></>;
    case "flippers": return <Penguin ref={set} who="flippers" x={18} mood={mood} front={<div style={{ position: "absolute", left: -56, top: 12, transform: "rotate(-7deg)" }}><Art name="i-bass" s={0.84} /></div>} />;
    case "pip": return <Penguin ref={set} who="pip" mood={mood} front={<div style={{ position: "absolute", left: 2, top: -140, transform: "rotate(calc(-4deg + var(--head,0) * 1deg))" }}><Art name="i-clarinet" s={0.74} /></div>} />;
    case "tux": return <><Penguin ref={set} who="tux" y={-26} s={1.08} mood={mood} /><Art name="i-drums" y={10} s={0.86} /><Art name="i-cymbal" x={118} y={-150} s={0.8} r={-8} /></>;
    case "bell": return <><Penguin ref={set} who="bell" y={-46} s={1.12} mood={mood} /><Art name="i-glock" y={8} s={0.92} /></>;
    default: return <Penguin ref={set} who="hare" mood={mood} front={<div style={{ position: "absolute", left: -6, top: -128, transform: "rotate(-7deg)" }}><Art name="i-flute" s={0.8} /></div>} />;
  }
}
