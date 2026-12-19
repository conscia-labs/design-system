import type { ConsciaMood } from "@conscia-labs/design-system";

/*
 * The playground's mood. Airy by default; "current" is the deprecated bordered
 * look with no data-mood, kept as a stored value for tests. It is stored per browser
 * and applied before paint by ThemeScript, so the shell never flashes.
 */
/* The package's moodStorageKey, so the header, MoodControl and DesignSystemPreferenceSync share one stored mood. */
export const playgroundMoodStorageKey = "conscia-mood:v1";
export const defaultPlaygroundMood: ConsciaMood = "airy";

/** Header and Moods page order: roomiest first. */
export const playgroundMoodOptions = ["airy", "balanced", "operational"] as const satisfies readonly ConsciaMood[];

export const playgroundMoodLabels: Record<ConsciaMood, string> = {
  airy: "Airy",
  balanced: "Balanced",
  operational: "Operational",
  current: "No mood",
};

export const playgroundMoodScript = `(function(){var root=document.documentElement;var mood="${defaultPlaygroundMood}";try{var stored=localStorage.getItem("${playgroundMoodStorageKey}");if(stored==="airy"||stored==="balanced"||stored==="operational"||stored==="current")mood=stored;}catch(_error){}if(mood==="current")root.removeAttribute("data-mood");else root.setAttribute("data-mood",mood);})();`;
