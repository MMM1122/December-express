export interface Cup { choc: number; milk: number; marsh: number; cin: number; cream: number; stir: number }
export const EMPTY_CUP: Cup = { choc: 0, milk: 0, marsh: 0, cin: 0, cream: 0, stir: 0 };
const FIRST = ["The Reluctant", "The Velvet", "The Second-Class", "The Suspiciously Good", "The Unsigned", "The Almost Sensible", "The Late", "The Whispering", "The Honourable", "The Undercover"];
const LAST = ["Blizzard", "Ambassador", "Nightcap", "Apology", "Hibernation", "Tunnel", "Duchess", "Overcoat", "Excuse", "Encore"];
/** The steward names every cup by looking at it for exactly as long as is polite. */
export function nameDrink(c: Cup): { name: string; note: string } {
  const all = c.choc && c.milk && c.marsh && c.cin && c.cream;
  if (!c.choc && !c.milk && !c.marsh && !c.cin && !c.cream) return { name: "The Emperor's New Cocoa", note: "Best enjoyed by those who can see it." };
  if (!c.choc && !c.milk) return { name: "The Garnish", note: "All decoration, no argument." };
  if (c.marsh >= 6) return { name: "The Marshmallow Avalanche", note: "Drinkers should carry a small shovel." };
  if (all && c.cin >= 2 && c.cream >= 2) return { name: "The Midnight Catastrophe", note: "Everything at once, and somehow a triumph." };
  if (c.cream >= 3) return { name: "The Unscheduled Alp", note: "Snow line begins just above the spoon." };
  if (c.cin >= 3) return { name: "The Polite Volcano", note: "It will warn you first. Slightly." };
  if (c.marsh === 1) return { name: "The Suspiciously Large Marshmallow", note: "It has been looking at you." };
  if (c.choc >= 2 && !c.milk && !c.marsh && !c.cream) return { name: "The Extremely Serious Chocolate", note: "Please do not smile while drinking." };
  if (c.milk && !c.choc) return { name: "The Cow's Opinion", note: "Strongly held, mildly expressed." };
  if (c.choc && c.milk && !c.stir) return { name: "The Diplomatic Separation", note: "Both sides are talking. Neither is mixing." };
  if (c.stir >= 4) return { name: "The Dizzy Magistrate", note: "Stirred well beyond the evidence." };
  if (all) return { name: "The Full Orchestra", note: "Every section came in on time." };
  const i = c.choc * 3 + c.milk * 5 + c.marsh * 7 + c.cin * 2 + c.cream * 11 + c.stir;
  return { name: `${FIRST[i % FIRST.length]} ${LAST[(i * 3 + 1) % LAST.length]}`, note: ["Goes beautifully with mountains.", "Recommended by nobody under oath.", "Pairs well with a window seat.", "Two sugars short of a scandal."][i % 4] };
}
