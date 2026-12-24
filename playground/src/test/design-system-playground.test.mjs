import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
// The shell is split across files; contracts read them as one source.
const readAppShell = () => ["app-shell", "app-shell-state", "app-shell-sidebar", "app-shell-navigation", "app-shell-header", "app-shell-frame"]
  .map((file) => read(`../../../src/patterns/${file}.tsx`))
  .join("\n");

function relativeLuminance(hex) {
  const channels = hex.match(/.{2}/g).map((channel) => Number.parseInt(channel, 16) / 255);
  const [red, green, blue] = channels.map((channel) => (
    channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  ));

  return (0.2126 * red) + (0.7152 * green) + (0.0722 * blue);
}

function contrastRatio(first, second) {
  const lighter = Math.max(relativeLuminance(first), relativeLuminance(second));
  const darker = Math.min(relativeLuminance(first), relativeLuminance(second));

  return (lighter + 0.05) / (darker + 0.05);
}

function runtimeExportsFromIndex(indexPath, directoryPath) {
  const index = read(indexPath);
  const moduleNames = [...index.matchAll(/export \* from "\.\/(.+)";/g)].map((match) => match[1]);
  const exports = new Set();

  for (const moduleName of moduleNames) {
    const source = read(`${directoryPath}/${moduleName}.${moduleName === "preferences" || moduleName === "utils" ? "ts" : "tsx"}`);
    for (const match of source.matchAll(/export (?:function|const)\s+([A-Za-z0-9_]+)/g)) exports.add(match[1]);
    for (const match of source.matchAll(/export \{([\s\S]*?)\};/g)) {
      for (const name of match[1].split(",").map((item) => item.trim().split(/\s+as\s+/).at(-1)).filter(Boolean)) exports.add(name);
    }
  }

  return exports;
}

test("playground inventory covers every public runtime export", () => {
  const inventory = read("../components/component-inventory.ts");
  const runtimeExports = new Set([
    ...runtimeExportsFromIndex("../../../src/primitives/index.ts", "../../../src/primitives"),
    ...runtimeExportsFromIndex("../../../src/patterns/index.ts", "../../../src/patterns"),
    ...runtimeExportsFromIndex("../../../src/foundation/index.ts", "../../../src/foundation"),
    ...[...read("../../../src/charts/index.ts").matchAll(/^export \{([\s\S]*?)\} from/gm)]
      .flatMap((match) => match[1].split(",").map((name) => name.trim()).filter(Boolean)),
  ]);
  const missing = [...runtimeExports].filter((name) => !inventory.includes(`"${name}"`));

  assert.deepEqual(missing, []);
});

test("playground displays the package version from one source", () => {
  const layout = read("../app/layout.tsx");
  const shell = read("../components/app-shell.tsx");
  const metadata = read("../lib/design-system-metadata.ts");

  assert.match(metadata, /import packageManifest from "\.\.\/\.\.\/\.\.\/package\.json"/);
  assert.match(metadata, /designSystemVersion = packageManifest\.version/);
  assert.match(layout, /version=\{designSystemVersion\}/);
  assert.match(shell, /Design system version \$\{version\}/);
});

test("CI validates main while the release tag deploys Pages and npm", () => {
  const ci = read("../../../.github/workflows/ci.yml");
  const publish = read("../../../.github/workflows/publish.yml");

  assert.match(ci, /pull_request:[\s\S]*- main/);
  assert.match(ci, /push:[\s\S]*- main/);
  assert.doesNotMatch(ci, /dev|release-policy/);
  assert.match(ci, /Build static playground/);
  assert.doesNotMatch(ci, /Configure GitHub Pages|Upload GitHub Pages artifact|deploy-pages/);
  assert.doesNotMatch(ci, /workflow_dispatch/);
  assert.match(publish, /tags:[\s\S]*"v\*\.\*\.\*"/);
  assert.match(publish, /fetch-depth: 0/);
  assert.match(publish, /git merge-base --is-ancestor/);
  assert.match(publish, /Configure GitHub Pages/);
  assert.match(publish, /Upload GitHub Pages artifact/);
  assert.match(publish, /deploy-pages:/);
  assert.match(publish, /needs: validate-release/);
});

test("component documentation is registry-driven and gives every family its own route", () => {
  const inventory = read("../components/component-inventory.ts");
  const docs = read("../components/component-docs.ts");
  const shell = read("../components/app-shell.tsx");
  const componentPage = read("../app/components/[slug]/page.tsx");

  const componentEntries = [...inventory.matchAll(/category: "(Primitive|Pattern|Compatibility)", family: "([^"]+)", slug: "([^"]+)"/g)];
  const slugs = componentEntries.map((entry) => entry[3]);

  assert.equal(slugs.length, 25);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) assert.match(inventory, new RegExp(`route: "/components/${slug}"`));
  assert.match(docs, /if \(!details\) throw new Error/);
  assert.match(shell, /componentDocs\.map/);
  assert.match(componentPage, /generateStaticParams/);
  assert.match(componentPage, /title="Options"/);
  assert.match(componentPage, /title="Usage"/);
  assert.match(componentPage, /Accessibility/);
  assert.match(componentPage, /Public exports/);
});

test("appearance and density are controlled through root attributes", () => {
  const sharedControls = read("../../../src/patterns/preference-controls.tsx");
  const sharedPreferences = read("../../../src/foundation/preferences.ts");
  const themeScript = read("../components/theme-script.tsx");
  const styles = read("../../../src/foundation/styles.css");

  assert.match(styles, /@import "@fontsource-variable\/inter\/opsz\.css";/);
  assert.match(styles, /--font-sans: "Inter Variable", "Inter", system-ui/);
  assert.doesNotMatch(styles, /Saans|Source Sans/);
  assert.match(sharedControls, /DesignPreferenceControls/);
  assert.match(sharedControls, /document\.documentElement/);
  assert.match(sharedPreferences, /dataset/);
  assert.match(sharedPreferences, /operational/);
  assert.match(themeScript, /DesignSystemPreferenceScript/);
  assert.match(sharedPreferences, /getConsciaPreferenceBootstrapScript/);
  assert.match(styles, /\[data-density="compact"\]/);
  assert.match(styles, /\[data-density="operational"\]/);
  assert.match(sharedControls, /DENSITY_KEY,\s*"comfortable"/);
  assert.match(sharedPreferences, /densityStorageKey/);
  assert.match(styles, /:root\[data-appearance="dark"\]/);
  assert.match(styles, /--ds-control-height/);
  assert.match(styles, /--ds-row-height/);
  assert.match(styles, /--ds-sidebar-width-mobile: 18rem;/);
  assert.match(styles, /--ds-topbar-height: 3\.5rem;/);
  assert.match(styles, /--ds-topbar-padding-x: 0\.75rem;/);
  assert.match(styles, /--ds-topbar-padding-x-wide: 1rem;/);
  assert.match(styles, /--ds-sidebar-header-height: var\(--ds-topbar-height\);/);
  assert.match(styles, /--ds-sidebar-group-label-size: 0\.75rem;/);
  assert.match(styles, /--ds-sidebar-group-label-line-height: 1rem;/);
  assert.match(styles, /--ds-display-title: clamp\(2rem, 4vw, 3\.5rem\);/);
});

test("playground display controls live in the header", () => {
  const shell = read("../components/app-shell.tsx");

  assert.match(shell, /<AppearanceControl /);
  // Mood replaced density as the second display preference.
  assert.doesNotMatch(shell, /DensityControl/);
  assert.match(shell, /aria-label="Mood"/);
  assert.match(read("../components/playground-mood-script.ts"), /playgroundMoodStorageKey = "conscia-mood:v1"/);
  assert.match(read("../../../src/foundation/preferences.ts"), /moodStorageKey = "conscia-mood:v1"/);
  assert.doesNotMatch(shell, /<DesignPreferenceControls/);
});

test("page titles use comfortable defaults with an explicit compact option", () => {
  const styles = read("../../../src/foundation/styles.css");
  const pageHeader = read("../../../src/patterns/page-header.tsx");

  assert.match(styles, /--ds-page-title: 1\.875rem;/);
  assert.match(
    styles,
    /\[data-density="compact"\][\s\S]*--ds-page-title: 1\.625rem;/,
  );
  assert.match(pageHeader, /ds-type-page-title/);
});

test("operational density exposes a token-backed Workspace-like type scale", () => {
  const styles = read("../../../src/foundation/styles.css");
  const preferences = read("../../../src/foundation/preferences.ts");
  const foundation = read("../app/foundation/page.tsx");

  assert.match(preferences, /ConsciaDensity = "compact" \| "comfortable" \| "operational"/);
  assert.match(styles, /--ds-body: 0\.9375rem;/);
  // Brand weights (380/570/670) and heading tracking tuned for Inter.
  assert.match(styles, /--ds-font-weight-regular: 380;/);
  assert.match(styles, /--ds-font-weight-medium: 570;/);
  assert.match(styles, /--ds-font-weight-semibold: 670;/);
  assert.match(styles, /--font-weight-semibold: var\(--ds-font-weight-semibold\);/);
  assert.match(styles, /--ds-title-weight: var\(--ds-font-weight-semibold\);/);
  assert.match(styles, /--ds-title-tracking: -0\.02em;/);
  assert.match(styles, /--ds-section-title-tracking: -0\.012em;/);
  assert.match(styles, /--ds-display-tracking: -0\.022em;/);
  assert.doesNotMatch(styles, /font-weight: [0-9]{3};/);
  assert.match(styles, /--ds-button-text-size: 0\.875rem;/);
  assert.match(styles, /--ds-body: 0\.8125rem;/);

  assert.match(styles, /--ds-title-line-height: 1\.08;/);
  assert.match(styles, /--ds-section-title: 1rem;/);
  assert.match(styles, /--ds-button-text-size: 0\.8125rem;/);
  assert.match(styles, /@utility ds-type-page-title/);
  assert.match(styles, /@utility ds-type-section-title/);
  assert.match(styles, /@utility ds-type-header-title/);
  assert.match(styles, /@utility ds-type-control/);
  assert.match(styles, /@utility ds-type-eyebrow/);
  assert.match(styles, /@utility ds-type-metric-value/);
  assert.match(foundation, /data-density="operational"/);
  assert.match(foundation, /ds-type-page-title/);
  assert.match(foundation, /ds-type-eyebrow/);
});

test("typography has dedicated role, density, font-loading, and usage documentation", () => {
  const typography = read("../app/typography/page.tsx");
  const shell = read("../components/app-shell.tsx");

  assert.match(shell, /id: "\/typography", label: "Typography"/);
  assert.match(typography, /Inter Variable/);
  for (const utility of [
    "ds-type-display-title",
    "ds-type-page-title",
    "ds-type-section-title",
    "ds-type-card-title",
    "ds-type-body",
    "ds-type-ui",
    "ds-type-metadata",
    "ds-type-eyebrow",
  ]) assert.match(typography, new RegExp(utility));
  for (const density of ["comfortable", "compact", "operational"]) {
    assert.match(typography, new RegExp(`density="${density}"`));
  }
  assert.match(typography, /Preserve heading order/);
  assert.match(typography, /@conscia-labs\/design-system\/styles\.css/);
});

test("official Conscia colors map to distinct primary, accent, and supporting brand roles", () => {
  const styles = read("../../../src/foundation/styles.css");
  const foundation = read("../app/foundation/page.tsx");
  const overview = read("../app/page.tsx");
  const appShell = read("../components/app-shell.tsx");
  const componentDemo = read("../components/component-demo.tsx");
  const patterns = read("../app/patterns/page.tsx");
  const darkTheme = styles.match(/:root\.dark,[\s\S]*?(?=\/\*\n \* Light sidebars)/)?.[0];

  assert.ok(darkTheme, "dark theme token block should be present");
  assert.equal(styles.match(/#1e0721/g)?.length, 1);
  assert.equal(styles.match(/#4962ff/g)?.length, 1);
  assert.equal(styles.match(/#1c4e51/g)?.length, 1);
  assert.match(styles, /--palette-burgundy: #1e0721;/);
  assert.match(styles, /--palette-electric-blue: #4962ff;/);
  assert.match(styles, /--palette-green: #1c4e51;/);
  assert.match(styles, /--brand: var\(--palette-burgundy\);/);
  assert.match(styles, /--brand-accent: var\(--palette-electric-blue\);/);
  assert.match(styles, /--brand-supporting: var\(--palette-green\);/);
  assert.match(styles, /--brand-secondary: var\(--brand-supporting\);/);
  assert.match(styles, /--color-brand-accent: var\(--brand-accent\);/);
  assert.match(styles, /--color-brand-supporting: var\(--brand-supporting\);/);
  assert.match(darkTheme, /--brand: var\(--palette-burgundy\);/);
  assert.match(darkTheme, /--brand-foreground: #ffffff;/);
  assert.match(darkTheme, /--brand-accent: #6b7cff;/);
  assert.match(darkTheme, /--brand-supporting: #a3d6cf;/);
  assert.ok(contrastRatio("1e0721", "ffffff") >= 4.5);

  const darkToken = (name) => {
    // Palette primitives are theme-independent and live in the first :root block.
    const raw = (darkTheme.match(new RegExp(`--${name}: ([^;]+);`)) ?? styles.match(new RegExp(`--${name}: ([^;]+);`)))?.[1];
    assert.ok(raw, `dark theme should define --${name}`);
    const reference = raw.match(/^var\(--([a-z0-9-]+)\)$/)?.[1];
    return reference ? darkToken(reference) : raw.replace("#", "");
  };
  for (const series of [1, 2, 3, 4, 5]) {
    for (const surface of ["canvas", "surface", "surface-raised", "surface-muted"]) {
      assert.ok(
        contrastRatio(darkToken(`chart-series-${series}`), darkToken(surface)) >= 3,
        `dark chart-series-${series} needs 3:1 against ${surface}`,
      );
    }
  }
  assert.ok(contrastRatio(darkToken("danger-foreground"), darkToken("danger-background")) >= 7);
  assert.ok(contrastRatio(darkToken("danger"), darkToken("danger-background")) >= 4.5);
  assert.ok(contrastRatio(darkToken("highlight-foreground"), darkToken("highlight-background")) >= 7);
  assert.ok(contrastRatio("ffffff", darkToken("action")) >= 4.5);

  assert.match(foundation, /Burgundy · primary identity surface/);
  assert.match(foundation, /Electric blue · brand accent/);
  assert.match(foundation, /Green · supporting brand expression/);
  // The shell brand is BrandLockup, whose mark is burgundy in light and white in dark.
  assert.match(appShell, /<BrandLockup /);
  assert.match(styles, /--brand-mark: var\(--brand\);[\s\S]*:root\.dark,[\s\S]*--brand-mark: #ffffff;/);
  assert.match(overview, /border-t-brand/);
  assert.match(componentDemo, /bg-brand p-3 text-brand-foreground/);
  assert.match(patterns, /bg-brand p-3 text-brand-foreground/);
  assert.match(styles, /workbench-section-action[\s\S]*?color: var\(--brand-accent\)/);
  assert.match(styles, /resource-row[^}]*hover[\s\S]*?color: var\(--brand-accent\)/);
});

test("appearance preference supports light, dark, system, persistence, and system sync", () => {
  const sharedControls = read("../../../src/patterns/preference-controls.tsx");
  const sharedPreferences = read("../../../src/foundation/preferences.ts");

  assert.match(sharedPreferences, /appearanceOptions: ConsciaAppearance\[\] = \["light", "dark", "system"\]/);
  assert.match(sharedControls, /values=\{appearanceOptions\}/);

  assert.match(sharedControls, /appearanceStorageKey/);
  assert.match(sharedControls, /allowedValues\.includes/);
  assert.match(sharedControls, /localStorage\.getItem\(key\)/);
  assert.match(sharedControls, /localStorage\.setItem\(key, value\)/);
  assert.match(sharedControls, /matchMedia\("\(prefers-color-scheme: dark\)"\)/);
  assert.match(sharedPreferences, /root\.classList\.toggle\("dark"/);
  assert.match(sharedControls, /PREFERENCE_EVENT = "conscia-preferences"/);
  assert.match(sharedControls, /window\.addEventListener\(PREFERENCE_EVENT/);
});

test("AI Models reference pattern renders required gateway terminology", () => {
  const pattern = read("../components/ai-models-resource-list.tsx");

  for (const term of ["AI Model", "Available Through", "Preferred Provider", "Capabilities", "Availability"]) {
    assert.match(pattern, new RegExp(term));
  }

  assert.doesNotMatch(pattern, /provider-native/i);
});

test("AI Models reference pattern keeps selection controls in the toolbar footprint", () => {
  const pattern = read("../components/ai-models-resource-list.tsx");

  assert.match(pattern, /bulkActions=\{/);
  assert.match(pattern, /aria-hidden=\{selectedIds\.size === 0\}/);
  assert.match(pattern, /"invisible flex items-center gap-2/);
  assert.match(pattern, /0 selected/);
  assert.match(pattern, /tabIndex=\{-1\}/);
});

test("playground consumes shared design-system exports", () => {
  const pattern = read("../components/ai-models-resource-list.tsx");
  const primitives = read("../app/primitives/page.tsx");
  const shell = read("../components/app-shell.tsx");

  assert.match(pattern, /from "@conscia-labs\/design-system"/);
  assert.match(primitives, /from "@conscia-labs\/design-system"/);
  assert.match(shell, /from "@conscia-labs\/design-system"/);
  assert.doesNotMatch(primitives, /function Button/);
});

test("semantic badge variants are available", () => {
  const badge = read("../../../src/primitives/badge.tsx");

  for (const variant of ["neutral", "information", "success", "warning", "danger", "accent"]) {
    assert.match(badge, new RegExp(`${variant}:`));
  }
});

test("button variants and sizes preserve the Conscia variant architecture", () => {
  const button = read("../../../src/primitives/button.tsx");

  for (const variant of ["default", "secondary", "outline", "ghost", "destructive", "link"]) {
    assert.match(button, new RegExp(`${variant}:`));
  }
  for (const size of ["sm", "default", "lg", "icon"]) {
    assert.match(button, new RegExp(`${size}:`));
  }
  assert.match(button, /function IconButton/);
  assert.doesNotMatch(button, /asChild/);
  assert.match(button, /default:[\s\S]*text-action-foreground/);
  assert.match(button, /outline:[\s\S]*bg-surface-control/);
  assert.match(button, /hover:bg-surface-control-hover/);
});

test("brand marks use published Conscia geometry and shared exports", () => {
  const brandIcon = read("../../../src/primitives/brand-icon.tsx");
  const brandWordmark = read("../../../src/primitives/brand-wordmark.tsx");
  const primitives = read("../../../src/primitives/index.ts");
  const foundationPage = read("../app/foundation/page.tsx");

  assert.match(primitives, /\.\/brand-icon/);
  assert.match(primitives, /\.\/brand-wordmark/);
  assert.match(brandIcon, /viewBox="0 0 240 240"/);
  assert.match(brandIcon, /fill=\"currentColor\"/);
  assert.match(brandIcon, /dark:text-white/);
  assert.match(brandWordmark, /viewBox="0 0 496 113"/);
  assert.match(brandWordmark, /fill=\"currentColor\"/);
  assert.match(brandWordmark, /dark:text-white/);
  assert.match(foundationPage, /BrandIcon/);
  assert.match(foundationPage, /BrandWordmark/);
});

test("the playground brand is the shared BrandLockup in the sidebar and the header", () => {
  const shell = read("../components/app-shell.tsx");
  const styles = read("../../../src/foundation/styles.css");

  assert.equal(shell.match(/<BrandLockup product="Design System"/g)?.length, 2);
  assert.doesNotMatch(shell, /BrandIcon/);
  // Collapsed sidebar: mark only, centred, with the name kept for assistive technology.
  assert.match(styles, /\[data-sidebar-state="collapsed"\] \[data-slot="app-sidebar"\] \[data-slot="brand-lockup-text"\] \{[^}]*clip-path: inset\(50%\)/);
  assert.match(styles, /\[data-sidebar-state="collapsed"\] \[data-slot="app-sidebar"\] \[data-slot="brand-lockup"\] \{[^}]*justify-content: center/);
  // Phone header: mark and product name.
  assert.match(styles, /@media \(max-width: 39\.99rem\) \{\s*\[data-slot="app-header-brand"\] \[data-slot="brand-lockup-name"\]/);
  // Colors come from the sidebar tokens inside any sidebar, and --sidebar-mark is set in every variant.
  assert.match(styles, /\[data-sidebar-variant\] \[data-slot="brand-lockup"\] \{[^}]*--ds-lockup-mark: var\(--sidebar-mark\)/);
  assert.equal(styles.match(/--sidebar-mark:/g)?.length, 5);
});

test("the playground opens in the airy mood and keeps Operational as a stored choice", () => {
  const mood = read("../components/playground-mood-script.ts");
  const layout = read("../app/layout.tsx");
  const themeScript = read("../components/theme-script.tsx");
  const shell = read("../components/app-shell.tsx");
  const moods = read("../app/moods/page.tsx");

  assert.match(mood, /defaultPlaygroundMood: ConsciaMood = "airy"/);
  assert.match(mood, /operational: "Operational"/);
  // Painted airy before hydration, then corrected from storage before paint.
  assert.match(layout, /<html[^>]*data-mood="airy"/);
  assert.match(themeScript, /playgroundMoodScript/);
  assert.match(mood, /if\(mood==="current"\)root\.removeAttribute\("data-mood"\)/);
  // The header and the Moods page share one setting, and leaving the Moods page keeps it.
  assert.match(shell, /aria-label=\{`Mood: \$\{playgroundMoodLabels\[mood\]\}`\}/);
  assert.match(moods, /setPlaygroundMood/);
  assert.doesNotMatch(moods, /delete root\.dataset\.mood/);
});

test("the sidebar header glow fades out inside the header and stays under moods", () => {
  const styles = read("../../../src/foundation/styles.css");
  const glow = styles.match(/\[data-slot="app-sidebar-header"\] \{\s*\/\*[^*]*\*\/\s*background-origin: border-box;\s*background-repeat: no-repeat;\s*background-image: radial-gradient\(([\s\S]*?)\);/);

  assert.ok(glow, "the glow paints once across the border box");
  assert.match(glow[1], /^\s*140% 100% at 0% 0%/);
  assert.match(glow[1], /transparent\s*$/);
  const moodHeader = styles.match(/\n\[data-mood\] \[data-slot="app-sidebar-header"\] \{([^}]*)\}/)[1];
  assert.match(moodHeader, /border-bottom-color: transparent/);
  assert.doesNotMatch(moodHeader, /background-image/);
});

test("field pattern owns help, error, disabled-compatible rhythm", () => {
  const field = read("../../../src/primitives/field.tsx");
  // Input takes its frame from the shared field shell.
  const input = `${read("../../../src/primitives/input.tsx")}\n${read("../../../src/primitives/field-control.ts")}`;
  const shell = read("../../../src/primitives/field-control.ts");
  const select = `${read("../../../src/primitives/select.tsx")}\n${shell}`;
  const textarea = `${read("../../../src/primitives/textarea.tsx")}\n${shell}`;
  const foundation = read("../../../src/foundation/styles.css");
  const primitives = read("../app/primitives/page.tsx");

  assert.match(field, /FieldGroup/);
  assert.match(field, /FieldError/);
  assert.match(field, /--ds-field-gap/);
  assert.match(foundation, /--ds-field-control-height: 2\.75rem/);
  for (const density of ["compact", "operational"]) {
    assert.match(foundation, new RegExp(`\\[data-density="${density}"\\] \\{[^}]*--ds-field-control-height: var\\(--ds-control-height\\);`));
  }
  assert.match(input, /--ds-field-control-height/);
  assert.match(input, /bg-surface-control/);
  assert.match(input, /ds-type-control/);
  assert.doesNotMatch(input, /placeholder:text-sm/);
  assert.match(select, /--ds-field-control-height/);
  assert.match(select, /bg-surface-control/);
  assert.match(select, /ds-type-control/);
  assert.match(textarea, /--ds-field-control-radius/);
  assert.match(textarea, /bg-surface-control/);
  assert.match(textarea, /ds-type-control/);
  assert.match(primitives, /aria-invalid/);
  assert.match(primitives, /disabled defaultValue/);
});

test("control surfaces preserve separation across light and dark themes", () => {
  const styles = read("../../../src/foundation/styles.css");

  assert.match(styles, /--surface-control: var\(--surface-muted\);/);
  assert.match(styles, /--surface-control-hover: var\(--surface-raised\);/);
  assert.match(
    styles,
    /:root\.dark,[\s\S]*--surface-control: var\(--surface-raised\);[\s\S]*--surface-control-hover: var\(--surface-muted\);/,
  );
  assert.match(styles, /--color-surface-control: var\(--surface-control\);/);
  assert.match(
    styles,
    /--color-surface-control-hover: var\(--surface-control-hover\);/,
  );
});

test("phase 6 exposes canonical action, control, and focus tokens only", () => {
  const styles = read("../../../src/foundation/styles.css");

  for (const token of [
    "--action",
    "--action-foreground",
    "--action-hover",
    "--action-active",
    "--action-background",
    "--surface-inverse",
    "--control-border",
    "--focus",
  ]) {
    assert.match(styles, new RegExp(`${token}:`));
    assert.match(styles, new RegExp(`--color-${token.slice(2)}:`));
  }

  for (const legacyToken of [
    "--background",
    "--foreground",
    "--card",
    "--popover",
    "--primary",
    "--secondary",
    "--muted",
    "--accent",
    "--destructive",
    "--border",
    "--input",
    "--ring",
    "--sidebar",
  ]) {
    assert.doesNotMatch(styles, new RegExp(`${legacyToken}(?=\\s*:)`));
    assert.doesNotMatch(styles, new RegExp(`--color-${legacyToken.slice(2)}(?=\\s*:)`));
  }
});

test("dark foundation uses a calm, distinguishable surface and text hierarchy", () => {
  const styles = read("../../../src/foundation/styles.css");
  const darkTheme = styles.match(/:root\.dark,[\s\S]*?(?=\/\*\n \* Light sidebars)/)?.[0];

  assert.ok(darkTheme, "dark theme token block should be present");
  assert.match(darkTheme, /--canvas: #1a171a;/);
  assert.match(darkTheme, /--surface: #221e22;/);
  assert.match(darkTheme, /--surface-raised: #2a262a;/);
  assert.match(darkTheme, /--surface-muted: #2d2a2e;/);
  assert.match(darkTheme, /--surface-floating: #312e32;/);
  assert.match(darkTheme, /--surface-overlay: #363237;/);
  assert.match(darkTheme, /--text-primary: #f3f0f3;/);
  assert.match(darkTheme, /--text-secondary: #dad6db;/);
  assert.match(darkTheme, /--text-supporting: #bdb7bd;/);
  assert.match(darkTheme, /--text-muted: #9d979d;/);
  assert.match(darkTheme, /--border-subtle: rgb\(255 255 255 \/ 7%\);/);
  for (const tier of ["raised", "floating", "overlay"]) {
    assert.match(darkTheme, new RegExp(`--ds-shadow-${tier}: inset 0 1px 0 rgb\\(255 255 255`));
  }
  assert.doesNotMatch(darkTheme, /--canvas: #000000;/);
  for (const legacyToken of ["--background:", "--card:", "--foreground:", "--primary:", "--secondary:", "--muted:", "--accent:", "--input:", "--ring:"]) {
    assert.doesNotMatch(styles, new RegExp(legacyToken));
  }

  for (const lightValue of [
    "--canvas: var\\(--palette-grey-200\\);",
    "--surface: #ffffff;",
    "--surface-muted: #ecedef;",
    "--surface-raised: #ffffff;",
  ]) {
    assert.match(styles, new RegExp(`:root,[\\s\\S]*${lightValue}`));
  }
});

test("dark reading fixture consumes semantic text and surface utilities", () => {
  const foundation = read("../app/foundation/page.tsx");

  assert.match(foundation, /Long-form reading surfaces/);
  assert.match(foundation, /bg-surface-raised/);
  assert.match(foundation, /bg-surface-muted/);
  assert.match(foundation, /text-text-secondary/);
  assert.match(foundation, /text-text-supporting/);
});

test("elevation scale routes resting, anchored, and modal layers through tokens", () => {
  const styles = read("../../../src/foundation/styles.css");
  const card = read("../../../src/primitives/card.tsx");

  for (const tier of ["raised", "floating", "overlay"]) {
    assert.match(styles, new RegExp(`--ds-shadow-${tier}:`));
    assert.match(styles, new RegExp(`--shadow-${tier}: var\\(--ds-shadow-${tier}\\);`));
  }
  assert.match(card, /default: "bg-surface shadow-\[var\(--ds-shadow-raised\)\]"/);
  // Dialog and AlertDialog take their popup classes from overlay-layers.
  for (const file of ["overlay-layers.ts", "sheet.tsx"]) {
    const source = read(`../../../src/primitives/${file}`);
    assert.match(source, /shadow-\[var\(--ds-shadow-overlay\)\]/);
    assert.doesNotMatch(source, /shadow-lg/);
  }
  assert.match(read("../../../src/primitives/select.tsx"), /shadow-\[var\(--ds-shadow-floating\)\]/);
});

test("expressive layer keeps brand, motion, chart, and texture roles token-backed", () => {
  const styles = read("../../../src/foundation/styles.css");
  const stateViews = read("../../../src/patterns/state-views.tsx");
  const dailyVolume = read("../../../src/patterns/daily-volume-chart.tsx");

  for (const role of ["brand-emphasis", "brand-emphasis-foreground", "brand-emphasis-background", "brand-emphasis-border"]) {
    assert.match(styles, new RegExp(`--color-${role}: var\\(--${role}\\);`));
  }
  // Brand emphasis is a deprecated alias; no plum value remains.
  assert.match(styles, /--brand-emphasis: var\(--brand-accent\);/);
  assert.doesNotMatch(styles, /#752870|#d58ecf|#b0549f|#9c2892|#be4bb1/);
  for (const role of ["highlight-background", "highlight-border", "highlight-foreground", "highlight-accent"]) {
    assert.match(styles, new RegExp(`--color-${role}: var\\(--${role}\\);`));
  }
  for (const series of [1, 2, 3, 4, 5]) {
    assert.doesNotMatch(styles, new RegExp(`--chart-series-${series}: var\\(--(success|warning|danger|information)\\)`));
  }
  assert.doesNotMatch(dailyVolume, /bg-chart-series-5/);
  for (const token of ["--ds-duration-fast", "--ds-duration-base", "--ds-duration-slow", "--ds-ease-enter", "--ds-ease-exit"]) {
    assert.match(styles, new RegExp(`${token}:`));
  }
  assert.match(styles, /\[data-slot="dialog-content"\]\[data-starting-style\]/);
  assert.match(styles, /\[data-slot="sheet-content"\]\[data-swipe-direction="right"\]/);
  assert.match(styles, /prefers-reduced-motion: reduce/);
  assert.match(styles, /@utility ds-skeleton/);
  assert.match(styles, /@utility ds-texture-wash/);
  // The page header wash starts at the workspace corner, never on an inset header box.
  assert.match(styles, /\[data-slot="main-region"\]:has\(\[data-slot="page-header"\]\[data-texture="wash"\]/);
  assert.match(styles, /:is\(\[data-slot="main-region"\], \[data-slot="page-frame"\]\) \[data-slot="page-header"\]\[data-texture="wash"\] \{\s*background-color: transparent;/);
  assert.match(styles, /radial-gradient\(closest-side at 30% 50%, var\(--ds-texture-tint\), transparent\)/);
  assert.doesNotMatch(read("../../../src/patterns/page-header.tsx"), /ds-texture-wash/);
  assert.match(styles, /@utility ds-texture-brand/);
  assert.match(styles, /mask-image: url\("data:image\/svg\+xml/);
  assert.match(styles, /--ds-texture-mark:/);
  assert.match(styles, /--trend-positive: var\(--brand-supporting\);/);
  assert.match(stateViews, /data-slot="state-view-spot"/);
  assert.match(stateViews, /tone = "danger"/);
});

test("chart tokens resolve to palette primitives and match across themes", () => {
  const styles = read("../../../src/foundation/styles.css");
  const block = (selector) => {
    const start = styles.indexOf(`${selector} {`);
    return styles.slice(start, styles.indexOf("\n}", start));
  };
  const chartTokens = (source) => new Map([...source.matchAll(/^\s*(--chart-[a-z0-9-]+):\s*([^;]+);/gm)].map((match) => [match[1], match[2]]));
  const palette = new Map([...block(":root").matchAll(/(--palette-[a-z0-9-]+):\s*(#[0-9a-f]{6});/g)].map((match) => [match[1], match[2].slice(1)]));
  const light = chartTokens(block(":root,\n[data-appearance-scope=\"light\"]"));
  const dark = chartTokens(block(":root.dark,\n:root[data-appearance=\"dark\"]"));

  assert.ok(light.size >= 30, "The light theme defines the chart token set.");
  assert.deepEqual([...dark.keys()].sort(), [...light.keys()].sort(), "Both themes define the same chart tokens.");
  for (const [theme, tokens] of [["light", light], ["dark", dark]]) {
    for (const [name, value] of tokens) {
      assert.doesNotMatch(value, /#|rgb|hsl|oklch/, `${theme} ${name} must not be a raw colour.`);
      const reference = value.match(/^var\((--palette-[a-z0-9-]+)\)$/)?.[1];
      if (reference) assert.ok(palette.has(reference), `${theme} ${name} references an undefined palette primitive.`);
    }
    for (const series of [1, 2, 3, 4, 5]) {
      assert.match(tokens.get(`--chart-series-${series}`), /^var\(--palette-/, `${theme} series ${series} comes from the palette.`);
    }
    assert.match(tokens.get("--chart-positive"), /var\(--success\)/);
    assert.match(tokens.get("--chart-negative"), /var\(--danger\)/);
  }

  const hex = (tokens, name) => palette.get(tokens.get(name).match(/var\((--palette-[a-z0-9-]+)\)/)[1]);
  for (const [tokens, surfaces] of [[light, ["ffffff", "f3f4f5"]], [dark, ["1a171a", "221e22", "2a262a", "2d2a2e"]]]) {
    for (const name of ["--chart-series-1", "--chart-series-2", "--chart-series-3", "--chart-series-4", "--chart-series-5", "--chart-series-other"]) {
      for (const surface of surfaces) {
        assert.ok(contrastRatio(hex(tokens, name), surface) >= 3, `${name} keeps 3:1 against #${surface}.`);
      }
    }
  }
  // Sequential steps get strictly stronger: darker on light surfaces, brighter on dark ones.
  const steps = (tokens) => [1, 2, 3, 4, 5].map((step) => relativeLuminance(hex(tokens, `--chart-sequential-${step}`)));
  assert.ok(steps(light).every((value, index, all) => index === 0 || value < all[index - 1]));
  assert.ok(steps(dark).every((value, index, all) => index === 0 || value > all[index - 1]));
  for (const token of ["series-other", "positive", "sequential-1", "diverging-5", "reference", "cursor", "tooltip-background"]) {
    assert.match(styles, new RegExp(`--color-chart-${token}: var\\(--chart-${token}\\);`));
  }
});

test("tabs separate routed navigation from layered content and mode switching", () => {
  const tabs = read("../../../src/primitives/tabs.tsx");
  const foundation = read("../../../src/foundation/styles.css");
  const primitives = read("../components/tabs-showcase.tsx");

  assert.match(tabs, /underline/);
  assert.match(tabs, /segmented/);
  assert.match(tabs, /NavigationTabs/);
  assert.match(tabs, /"aria-current": active \? "page" : undefined/);
  assert.match(tabs, /px-\[var\(--ds-tab-padding-x\)\]/);
  assert.match(tabs, /hover:bg-surface-muted/);
  assert.match(tabs, /after:bg-selection-indicator/);
  assert.match(tabs, /useScrollPosition/);
  assert.match(read("../../../src/primitives/use-scroll-position.ts"), /ResizeObserver/);
  assert.match(tabs, /rail\.scrollLeft/);
  assert.doesNotMatch(tabs, /\.scrollIntoView\(/);
  assert.match(tabs, /data-scroll-position/);
  assert.match(foundation, /--ds-tab-rail-height: 2\.75rem/);
  assert.match(foundation, /--ds-tab-padding-x: 0\.875rem/);
  assert.match(foundation, /mask-image: linear-gradient/);
  assert.match(primitives, /NavigationTabs aria-label="Resource sections"/);
  assert.match(primitives, /variant="segmented"/);
});

test("table states are stable for selected and hover rows", () => {
  const table = read("../../../src/primitives/table.tsx");
  const dataTable = read("../../../src/patterns/data-table.tsx");
  const entityTable = read("../../../src/patterns/entity-table.tsx");
  const primitives = read("../app/primitives/page.tsx");

  assert.match(table, /hover:bg-surface-muted/);
  assert.match(table, /data-\[selected=true\]:bg-selection-background/);
  assert.match(dataTable, /Checkbox/);
  assert.match(dataTable, /aria-label/);
  assert.match(dataTable, /indeterminate=/);
  assert.match(dataTable, /aria-selected=/);
  assert.match(entityTable, /caption\?: React\.ReactNode/);
  assert.match(entityTable, /DataTable/);
  assert.match(entityTable, /onRowClick/);
  assert.match(primitives, /data-selected="true"/);
});

test("tables separate header and footer bands and size controls for touch", () => {
  const styles = read("../../../src/foundation/styles.css");
  const table = read("../../../src/primitives/table.tsx");
  const dataTable = read("../../../src/patterns/data-table.tsx");

  assert.match(styles, /--surface-table-header: #e5e6e9;/);
  assert.match(styles, /--color-surface-table-header: var\(--surface-table-header\);/);
  assert.match(styles, /@media \(pointer: coarse\) \{\s*:root,\s*\[data-density\] \{\s*--ds-control-height: 2\.75rem;\s*--ds-control-height-sm: 2\.75rem;/);
  assert.match(table, /caption-top/);
  assert.doesNotMatch(table, /caption-bottom/);
  assert.match(table, /visible \? "ds-type-metadata[^"]*" : "sr-only"/);
  assert.match(dataTable, /<TableCaption visible=\{showCaption\}>/);
});

test("Base UI state markers replace compatibility state markers", () => {
  const collapsible = read("../../../src/primitives/collapsible.tsx");
  const styles = read("../../../src/foundation/styles.css");

  assert.doesNotMatch(collapsible, /data-state/);
  assert.match(collapsible, /BaseCollapsible\.Trigger data-slot="collapsible-trigger"/);
  // Sidebar, Collapsible and Disclosure panels share one open/close animation.
  assert.match(styles, /\[data-slot="sidebar-collapsible-content"\], \[data-slot="collapsible-content"\], \[data-slot="disclosure-content"\]\)\[data-open\]/);
  assert.match(styles, /var\(--collapsible-panel-height\)/);
});

test("page toolbar reserves a stable shared footprint for bulk actions", () => {
  const toolbar = read("../../../src/patterns/page-toolbar.tsx");

  assert.match(toolbar, /lg:grid-cols-\[minmax\(0,1fr\)_auto\]/);
  assert.match(toolbar, /min-h-\[var\(--ds-control-height\)\]/);
  assert.match(toolbar, /data-slot="page-toolbar-bulk-actions"/);
});

test("resource detail pattern exposes summary, sections, and key-value helpers", () => {
  const resourceDetail = read("../../../src/patterns/resource-detail.tsx");
  const patternIndex = read("../../../src/patterns/index.ts");

  for (const exportName of [
    "ResourceSummary",
    "DetailSections",
    "DetailSection",
    "KeyValueList",
    "KeyValueItem",
  ]) {
    assert.match(resourceDetail, new RegExp(exportName));
  }

  assert.match(resourceDetail, /--ds-space-section/);
  assert.match(resourceDetail, /border-border-subtle/);
  assert.match(resourceDetail, /variant\?: "plain" \| "surface"/);
  assert.match(resourceDetail, /variant\?: "surface" \| "open"/);
  assert.match(patternIndex, /\.\/resource-detail/);
});

test("dialog uses Base UI structure and exposes body and footer helpers", () => {
  const dialog = read("../../../src/primitives/dialog.tsx");
  const sheet = read("../../../src/primitives/sheet.tsx");
  const primitives = read("../app/primitives/page.tsx");

  for (const exportName of ["DialogPortal", "DialogOverlay", "DialogBody", "DialogFooter", "DialogClose"]) {
    assert.match(dialog, new RegExp(exportName));
  }
  assert.match(dialog, /@base-ui\/react\/dialog/);
  assert.match(sheet, /SheetBody/);
  assert.match(sheet, /SheetFooter/);
  assert.match(primitives, /<DialogBody>/);
  assert.match(primitives, /<DialogFooter>/);
});

test("dropdown menu exports group composition for accessible action clusters", () => {
  const dropdown = read("../../../src/primitives/dropdown-menu.tsx");
  const primitiveIndex = read("../../../src/primitives/index.ts");

  assert.match(dropdown, /function DropdownMenuGroup/);
  assert.match(dropdown, /Menu\.Group/);
  assert.match(dropdown, /DropdownMenuGroup,/);
  assert.match(primitiveIndex, /\.\/dropdown-menu/);
});

test("select and menu typography use compact shared defaults", () => {
  const styles = read("../../../src/foundation/styles.css");
  const select = read("../../../src/primitives/select.tsx");
  const dropdown = read("../../../src/primitives/dropdown-menu.tsx");
  const searchableSelect = read("../../../src/primitives/searchable-select.tsx");

  assert.match(styles, /--ds-menu-item-size: 0\.75rem;/);
  assert.match(styles, /--ds-menu-label-size: 0\.6875rem;/);

  for (const primitive of [select, dropdown]) {
    assert.match(primitive, /ds-type-menu-item/);
  }

  for (const primitive of [select, dropdown, searchableSelect]) {
    assert.match(primitive, primitive === searchableSelect ? /Combobox/ : /ds-type-menu-label/);
  }
});

test("package public exports include primitives and patterns", () => {
  const index = read("../../../src/index.ts");
  const primitiveIndex = read("../../../src/primitives/index.ts");
  const patternIndex = read("../../../src/patterns/index.ts");

  assert.match(index, /export \* from "\.\/foundation"/);
  assert.match(index, /export \* from "\.\/patterns"/);
  assert.match(index, /export \* from "\.\/primitives"/);
  assert.match(primitiveIndex, /\.\/field/);
  assert.match(primitiveIndex, /\.\/dialog/);
  for (const primitive of ["avatar", "collapsible", "label", "separator", "sheet", "skeleton", "switch"]) {
    assert.match(primitiveIndex, new RegExp(`\\.\\/${primitive}`));
  }
  assert.match(patternIndex, /\.\/entity-table/);
  assert.match(patternIndex, /\.\/app-shell/);
  assert.match(patternIndex, /\.\/preference-controls/);
  assert.match(patternIndex, /\.\/sidebar-navigation/);
  assert.match(patternIndex, /\.\/code-block/);
  assert.match(patternIndex, /\.\/value-meter/);
});

test("shared code and value patterns remain domain agnostic", () => {
  const codeBlock = read("../../../src/patterns/code-block.tsx");
  const valueMeter = read("../../../src/patterns/value-meter.tsx");

  assert.match(codeBlock, /CodeBlockSnippet/);
  assert.match(codeBlock, /navigator\.clipboard\.writeText/);
  assert.match(codeBlock, /@container\/code-block/);
  assert.match(codeBlock, /overflow-x-auto overscroll-x-contain/);
  assert.match(codeBlock, /selectorLabel/);
  assert.match(codeBlock, /role="status"/);
  assert.match(valueMeter, /role="meter"/);
  assert.doesNotMatch(`${codeBlock}\n${valueMeter}`, /Gateway|API key|AI Model|Conscia/);
});

test("shared shell patterns expose structure without gateway-specific behavior", () => {
  const shell = readAppShell();
  const styles = read("../../../src/foundation/styles.css");

  for (const exportName of [
    "AppShell",
    "AppSidebar",
    "NavigationGroup",
    "NavigationItem",
    "SidebarTrigger",
    "TopBar",
    "PageFrame",
    "InspectorRegion"
  ]) {
    assert.match(shell, new RegExp(exportName));
  }
  assert.match(shell, /Sheet/);
  assert.match(shell, /data-sidebar-state/);
  assert.match(shell, /readPersistedSidebarOpen/);
  assert.match(shell, /localStorage\.setItem/);
  assert.match(shell, /subscribeToSidebarOpen/);
  assert.match(shell, /data-\[sidebar-state=collapsed\]:\[--ds-app-sidebar-width:3\.5rem\]/);
  assert.match(shell, /--ds-app-sidebar-width-mobile/);
  assert.doesNotMatch(shell, /\[&>button\]:hidden/);
  assert.match(shell, /--ds-sidebar-item-height-touch/);
  assert.match(shell, /bg-sidebar-active-background/);
  assert.match(shell, /text-sidebar-active-foreground/);
  assert.doesNotMatch(shell, /--sidebar-active-indicator/);
  assert.doesNotMatch(shell, /bg-action-background text-sidebar-primary-text/);
  assert.match(styles, /--sidebar-active-background:/);
  assert.match(styles, /--color-sidebar-active-background:/);
  assert.doesNotMatch(styles, /--sidebar:/);
  assert.doesNotMatch(styles, /--color-sidebar:/);
  assert.match(styles, /ds-sidebar-expand/);
  assert.match(styles, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(shell, /organizationSlug/);
  assert.doesNotMatch(shell, /usePathname/);
});

test("sidebar semantics resolve through shared light and dark roles", () => {
  const styles = read("../../../src/foundation/styles.css");
  const shell = readAppShell();
  const navigation = read("../../../src/patterns/sidebar-navigation.tsx");

  for (const token of [
    "--sidebar-canvas",
    "--sidebar-header",
    "--sidebar-content",
    "--sidebar-hover",
    "--sidebar-primary-text",
    "--sidebar-secondary-text",
    "--sidebar-metadata-text",
    "--sidebar-icon",
    "--sidebar-search",
    "--sidebar-footer",
    "--sidebar-group-label",
    "--sidebar-group-count",
    "--sidebar-focus-ring",
  ]) {
    assert.match(styles, new RegExp(`${token}:`));
    assert.match(styles, new RegExp(`--color-${token.slice(2)}:`));
  }

  assert.match(styles, /\[data-sidebar-variant="light"\]/);
  assert.match(styles, /data-sidebar-variant="auto"/);
  assert.match(styles, /--sidebar-active-background: var\(--action-background\)/);
  assert.match(styles, /--sidebar-active-indicator: var\(--selection-indicator\)/);
  assert.match(shell, /variant\?: "light" \| "dark" \| "auto"/);
  assert.match(shell, /data-sidebar-variant=\{variant\}/);
  assert.match(shell, /function SidebarSearch/);
  assert.match(shell, /min-h-\[var\(--ds-topbar-height\)\]/);
  assert.match(shell, /h-\[var\(--ds-topbar-height\)\]/);
  assert.match(shell, /px-\[var\(--ds-topbar-padding-x\)\]/);
  assert.match(shell, /gap-\[var\(--ds-sidebar-item-gap\)\]/);
  assert.match(shell, /leading-\[var\(--ds-sidebar-group-label-line-height\)\]/);
  assert.match(shell, /font-normal uppercase leading-\[var\(--ds-sidebar-group-label-line-height\)\] tracking-\[0\.04em\]/);
  assert.match(navigation, /gap-\[var\(--ds-sidebar-group-gap\)\]/);
  assert.match(shell, /Place this control inside AppHeader or TopBar/);
  assert.match(
    shell,
    /text-\[length:var\(--ds-sidebar-group-label-size\)\]/,
  );
});

test("shared sidebar navigation supports collapsed flyouts without owning routes", () => {
  const navigation = read("../../../src/patterns/sidebar-navigation.tsx");
  const playgroundShell = read("../components/app-shell.tsx");

  assert.match(navigation, /sidebarState === "collapsed" && !isMobile/);
  assert.match(navigation, /<DropdownMenu/);
  assert.match(navigation, /side=\{sidebarSide === "left" \? "right" : "left"\}/);
  assert.match(navigation, /sideOffset=\{8\}/);
  assert.match(navigation, /<Collapsible/);
  assert.match(navigation, /localStorage\.setItem/);
  assert.match(navigation, /renderLink/);
  assert.match(navigation, /badge\?: React\.ReactNode/);
  assert.match(navigation, /count\?: React\.ReactNode/);
  assert.doesNotMatch(navigation, /asChild/);
  assert.doesNotMatch(navigation, /@radix-ui\/react-slot/);
  assert.match(navigation, /collapsedLabel\?: React\.ReactNode/);
  assert.doesNotMatch(navigation, /next\/link/);
  assert.doesNotMatch(navigation, /usePathname/);
  assert.match(playgroundShell, /<SidebarNavigation/);
  // The shell follows the mood: integrated by default, split while the Moods page sets one.
  assert.match(playgroundShell, /headerLayout=\{sidebar\.headerLayout\}/);
  assert.match(playgroundShell, /<AppHeaderBrand>/);
  assert.match(playgroundShell, /type: "group"/);
  assert.match(playgroundShell, /label: "Reference examples"/);
  // The Moods page can change the sidebar props; the default is the quiet auto sidebar.
  const sidebarOptions = read("../components/sidebar-options.ts");
  assert.match(playgroundShell, /<AppSidebar\s+variant=\{sidebar\.variant\}/);
  assert.match(playgroundShell, /treatment=\{sidebar\.variant === "auto" \? "quiet" : undefined\}/);
  assert.match(sidebarOptions, /defaultSidebarOptions: SidebarOptions = \{ variant: "auto", activeStyle: "auto", layout: "auto", headerLayout: "auto" \}/);
});

test("app header follows the shell: integrated bar, or a transparent sticky header beside a full-height sidebar", () => {
  const shell = readAppShell();
  const styles = read("../../../src/foundation/styles.css");

  assert.match(shell, /headerLayout\?: "auto" \| "split" \| "integrated"/);
  assert.match(shell, /variant\?: "auto" \| "bar" \| "transparent"/);
  assert.match(shell, /data-scrolled=\{scrolled \? "true" : undefined\}/);
  assert.match(shell, /data-slot="app-header-brand"/);
  assert.match(shell, /data-slot="app-header-title"/);
  // Auto resolves in CSS from the mood, so it never flashes the wrong layout on hydration.
  assert.match(styles, /\[data-header-layout="auto"\] \[data-slot="main-region"\] \{\n  padding-top: var\(--ds-topbar-height\);/);
  assert.match(styles, /\[data-header-layout="split"\], \[data-mood\] \[data-header-layout="auto"\]\) \[data-slot="main-region"\] > \[data-slot="app-header"\] \{\n  position: sticky;/);
  assert.match(styles, /\[data-slot="app-header"\]\[data-variant="transparent"\]\[data-scrolled="true"\]::before/);
  assert.match(styles, /--ds-app-header-height: 4\.5rem;/);
  // No mood floats the scrolled header; apps opt in with the --ds-app-header-scrolled-* tokens.
  assert.equal(styles.match(/--ds-app-header-scrolled-radius:/g)?.length, 1);

  const example = read("../app/examples/floating-workspace/page.tsx");
  assert.match(example, /<AppHeader variant=\{header\}>/);
  assert.match(example, /<AppHeaderTitle title=\{activeLabel\}/);
  assert.doesNotMatch(example, /<TopBar/);
});

test("app shell uses render composition and tracks sidebar overflow affordances", () => {
  const shell = readAppShell();
  const styles = read("../../../src/foundation/styles.css");

  assert.match(shell, /useRender/);
  assert.match(shell, /useSidebarOverflow/);
  assert.match(shell, /data-scroll-before/);
  assert.match(shell, /data-scroll-after/);
  assert.doesNotMatch(shell, /@radix-ui\/react-slot/);
  assert.doesNotMatch(shell, /asChild/);
  assert.match(styles, /data-slot="app-sidebar-content"\]\[data-scroll-after="true"\]/);
  assert.match(styles, /prefers-reduced-motion: reduce/);
});

test("shared package keeps canonical primitives clean and quarantines compatibility aliases", () => {
  const primitiveFiles = [
    "badge.tsx",
    "button.tsx",
    "card.tsx",
    "checkbox.tsx",
    "input.tsx",
    "select.tsx",
    "switch.tsx",
    "table.tsx",
    "tabs.tsx",
    "textarea.tsx"
  ];

  for (const file of primitiveFiles) {
    assert.doesNotMatch(
      read(`../../../src/primitives/${file}`),
      /Conscia[A-Z]/,
      `${file} should not export Conscia-prefixed aliases`,
    );
  }

  const compat = read("../../../src/primitives/compat.tsx");
  const primitiveIndex = read("../../../src/primitives/index.ts");
  const readme = read("../../../README.md");

  assert.match(compat, /Temporary Admin UI migration aliases/);
  assert.match(compat, /ConsciaButton/);
  assert.match(primitiveIndex, /\.\/compat/);
  assert.doesNotMatch(readme, /ConsciaButton|ConsciaCard|ConsciaFormSelect/);
});

test("brand palette roles keep AA contrast in light mode", () => {
  const styles = read("../../../src/foundation/styles.css");
  const light = styles.slice(0, styles.indexOf(':root.dark,\n:root[data-appearance="dark"]'));
  const lightToken = (name) => {
    const matches = [...light.matchAll(new RegExp(`--${name}: ([^;]+);`, "g"))];
    const raw = matches.at(-1)?.[1];
    assert.ok(raw, `light theme should define --${name}`);
    const reference = raw.match(/^var\(--([a-z0-9-]+)\)$/)?.[1];
    return reference ? lightToken(reference) : raw.replace("#", "");
  };

  for (const [name, hex] of Object.entries({
    burgundy: "1e0721", "electric-blue": "4962ff", green: "1c4e51", peach: "ffe8e9", "grey-200": "f3f4f5",
  })) {
    assert.equal(lightToken(`palette-${name}`), hex);
  }
  assert.equal(lightToken("action"), "4962ff");
  assert.equal(lightToken("canvas"), "f3f4f5");

  const pairs = [
    ["ffffff", "action", 4.5],
    ["ffffff", "action-hover", 4.5],
    ["text-link", "canvas", 4.5],
    ["text-supporting", "canvas", 4.5],
    ["text-supporting", "surface-table-header", 4.5],
    ["text-muted", "canvas", 4.5],
    ["text-muted", "surface-muted", 4.5],
    ["ffffff", "danger", 4.5],
    ["danger", "danger-background", 4.5],
    ["danger-foreground", "danger-background", 7],
    ["highlight-foreground", "highlight-background", 7],
    ["highlight-accent", "highlight-background", 3],
    ["brand-supporting", "brand-supporting-background", 4.5],
    ["selection-foreground", "selection-background-strong", 7],
    ["selection-background-strong", "canvas", 1.3],
    ["focus", "canvas", 3],
  ];
  const resolve = (value) => (/^[0-9a-f]{6}$/.test(value) ? value : lightToken(value));
  for (const [foreground, background, minimum] of pairs) {
    const ratio = contrastRatio(resolve(foreground), resolve(background));
    assert.ok(ratio >= minimum, `${foreground} on ${background} is ${ratio.toFixed(2)}:1, needs ${minimum}:1`);
  }
  // Danger must not reuse the brand peach, which belongs to highlight.
  assert.notEqual(lightToken("danger-background"), lightToken("highlight-background"));
});

test("balanced and airy moods keep text legible on their canvases and tints", () => {
  const styles = read("../../../src/foundation/styles.css");
  const preferences = read("../../../src/foundation/preferences.ts");
  assert.match(preferences, /export type ConsciaMood = "current" \| "operational" \| "balanced" \| "airy";/);

  const textSupporting = "575b69";
  // Balanced is the base every mood shares; operational and airy only retune it.
  for (const [mood, selector] of [["balanced", "\\[data-mood\\]"]]) {
    const block = styles.match(new RegExp(`\\n${selector} \\{([^}]*)\\}`))?.[1];
    assert.ok(block, `${mood} mood should define tokens`);
    const canvas = block.match(/--canvas: #([0-9a-f]{6});/)?.[1];
    assert.ok(canvas, `${mood} mood should set a light canvas`);
    assert.ok(contrastRatio(textSupporting, canvas) >= 4.5, `text-supporting on the ${mood} canvas needs 4.5:1`);
    assert.match(block, /--ds-shadow-raised: 0 0 #0000;/);
  }
  // Mood canvases are light only; dark mode keeps the dark canvas on scoped subtrees.
  assert.match(styles, /:root\.dark \[data-mood\],[\s\S]*?--canvas: #1a171a;/);
  // Uppercase labels and utility borders need selector rules, not just tokens.
  assert.match(styles, /\[data-slot="eyebrow"\], \[data-slot="table-head"\], \[data-slot="table-head"\] button\) \{\s*text-transform: none;/);

  // Moods float the sidebar unless the shell asks for a flush one.
  const balancedBlock = styles.match(/\n\[data-mood\] \{([^}]*)\}/)[1];
  const airyBlock = styles.match(/\[data-mood="airy"\] \{([^}]*)\}/)[1];
  assert.match(balancedBlock, /--ds-app-sidebar-inset: var\(--ds-sidebar-float-inset\);/);
  assert.match(airyBlock, /--ds-sidebar-float-inset: 0\.75rem;/);
  assert.match(styles, /\[data-sidebar-layout="floating"\] \{\s*--ds-app-sidebar-inset: var\(--ds-sidebar-float-inset\);/);
  assert.match(styles, /\[data-sidebar-layout="flush"\] \{\s*--ds-app-sidebar-inset: 0px;\s*--ds-app-sidebar-radius: 0px;/);
  assert.ok(
    styles.indexOf('[data-sidebar-layout="flush"] {') > styles.indexOf('[data-mood="airy"] {'),
    "the flush layout must follow the mood blocks so it wins on the same element",
  );
  // A mood never recolours the sidebar: auto follows the appearance, and burgundy is the explicit brand variant.
  assert.match(styles, /\n\[data-sidebar-variant="brand"\] \{\s*--sidebar-canvas: var\(--palette-burgundy\);/);
  assert.match(styles, /\n\[data-chrome="brand"\] \{\s*color-scheme: dark;/);
  assert.doesNotMatch(styles, /data-mood="(balanced|airy)"\]\) \[data-sidebar-variant="auto"\] \{/);
  // The white-overlay fill is for brand sidebars only, in every mood; no mood makes the active item a solid pill.
  assert.doesNotMatch(styles, /data-mood="airy"\] \[data-sidebar-active="auto"\] :is/);
  assert.match(styles, /\n\[data-mood\] \[data-sidebar-active="auto"\]\[data-sidebar-variant="brand"\] [^{]*\{\s*--sidebar-active-background: rgb\(255 255 255 \/ 14%\);/);
  // Solid active items invert the sidebar, so they read on every variant.
  assert.match(styles, /\[data-sidebar-active="solid"\] :is\([^)]*\) \{\s*--sidebar-active-background: var\(--sidebar-primary-text\);\s*--sidebar-active-foreground: var\(--sidebar-canvas\);/);
  // Burgundy on the white active pill and white on burgundy both clear AA.
  assert.ok(contrastRatio("1e0721", "ffffff") >= 4.5);

  // Toned metric tiles keep supporting text above AA on every pale tint.
  for (const tint of ["ffe8e9", "d8eeeb", "d9ddff"]) {
    assert.ok(contrastRatio(textSupporting, tint) >= 4.5, `text-supporting on #${tint} needs 4.5:1`);
  }
});

test("brand chrome and supergraphic stay token-backed", () => {
  const styles = read("../../../src/foundation/styles.css");
  const chrome = styles.match(/\[data-chrome="brand"\],?[^{]*\{([^}]*)\}/)?.[1];
  assert.ok(chrome, "brand chrome scope should exist");
  for (const token of ["--canvas: var(--palette-burgundy);", "--text-primary: #ffffff;", "--focus: #7f8fff;", "--surface-control:"]) {
    assert.ok(chrome.includes(token), `brand chrome should set ${token}`);
  }
  assert.match(styles, /\[data-sidebar-variant="brand"\],?[^{]*\{[^}]*--sidebar-canvas: var\(--palette-burgundy\);/);
  const supergraphic = styles.match(/@utility ds-supergraphic \{([\s\S]*?)\n\}/)?.[1];
  assert.ok(supergraphic, "ds-supergraphic utility should exist");
  assert.match(supergraphic, /background-color: var\(--ds-supergraphic-color\);/);
  // A raw "#" inside a data URI starts a fragment and silently breaks the mask.
  const mask = supergraphic.match(/mask-image: url\("([^"]+)"\)/)?.[1];
  assert.ok(mask?.startsWith("data:image/svg+xml,"));
  assert.ok(!mask.includes("#"), "supergraphic data URI must not contain #");
  assert.match(read("../app/shell-navigation/page.tsx"), /ds-supergraphic/);
});

test("page headers inside cards never start the region wash", () => {
  const styles = read("../../../src/foundation/styles.css");
  const regionRule = styles.match(/\[data-slot="main-region"\]:has\(([^{]*)\{/)?.[1] ?? "";
  assert.match(regionRule, /:not\(:is\(\[data-slot="card"\], \[data-slot="inventory-surface"\]\) \*\)/);
});
