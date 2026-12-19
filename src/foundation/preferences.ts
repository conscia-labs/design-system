export type ConsciaAppearance = "light" | "dark" | "system";
/** @deprecated Moods replace densities: operational, balanced, airy. Removed in 2.0. */
export type ConsciaDensity = "compact" | "comfortable" | "operational";
/**
 * How open a page feels, set with a `data-mood` attribute on the root or a
 * subtree. `balanced` is the standard: set it on the root of every app.
 * `operational` is the same look, tighter; `airy` is the same look, roomier.
 * Unlike appearance and density it is a product decision per surface, not a
 * stored user preference.
 *
 * `current` (no attribute, the older bordered look) is deprecated. It keeps
 * working in 1.x; in 2.0 it is removed and an app with no mood gets balanced.
 */
export type ConsciaMood = "current" | "operational" | "balanced" | "airy";

export const appearanceOptions: ConsciaAppearance[] = ["light", "dark", "system"];
/** @deprecated Use `userMoodOptions`. Removed in 2.0. */
export const densityOptions: ConsciaDensity[] = ["comfortable", "compact", "operational"];
export const moodOptions: ConsciaMood[] = ["current", "operational", "balanced", "airy"];
/** The moods a person can pick, tightest first. */
export const userMoodOptions: Exclude<ConsciaMood, "current">[] = ["operational", "balanced", "airy"];

/** Props that apply a mood to an element: `<main {...moodProps("airy")}>`. */
export function moodProps(mood: ConsciaMood): { "data-mood"?: Exclude<ConsciaMood, "current"> } {
  return mood === "current" ? {} : { "data-mood": mood };
}
export const appearanceStorageKey = "conscia-appearance:v1";
/** @deprecated Use `moodStorageKey`. Removed in 2.0. */
export const densityStorageKey = "conscia-density:v1";
export const moodStorageKey = "conscia-mood:v1";

export function applyConsciaPreferences(
  root: HTMLElement,
  appearance: ConsciaAppearance,
  density: ConsciaDensity,
  systemDark = false,
  /** The person's stored mood. Omit or pass `current` to leave the app's own `data-mood` alone. */
  mood: ConsciaMood = "current",
) {
  root.dataset.appearance = appearance;
  // A chosen mood replaces the density preset, so the two never stack.
  root.dataset.density = mood === "current" ? density : "comfortable";
  if (mood !== "current") root.dataset.mood = mood;
  root.classList.toggle("dark", appearance === "dark" || (appearance === "system" && systemDark));
}

/**
 * Returns a small, dependency-free bootstrap that applies persisted preferences
 * before the first paint. It is safe to inline in a document head or layout.
 */
export function getConsciaPreferenceBootstrapScript() {
  return `(function(){try{var root=document.documentElement;var appearance=localStorage.getItem("${appearanceStorageKey}")||localStorage.getItem("conscia-appearance")||"system";var density=localStorage.getItem("${densityStorageKey}")||localStorage.getItem("conscia-density")||"comfortable";if(appearance!=="light"&&appearance!=="dark"&&appearance!=="system")appearance="system";if(density!=="compact"&&density!=="comfortable"&&density!=="operational")density="comfortable";var systemDark=window.matchMedia("(prefers-color-scheme: dark)").matches;var mood=localStorage.getItem("${moodStorageKey}");if(mood==="operational"||mood==="balanced"||mood==="airy"){root.dataset.mood=mood;density="comfortable";}root.dataset.appearance=appearance;root.dataset.density=density;root.classList.toggle("dark",appearance==="dark"||(appearance==="system"&&systemDark));}catch(_error){}})();`;
}
