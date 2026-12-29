# lcano-react-ui

A React UI component library for personal projects — built to standardize design and speed
up interface development across multiple apps (Portuguese and English).

## Requirements

Peer dependencies — install these in your project, they aren't bundled:

- `react >= 16.8.0`
- `react-dom >= 16.8.0`
- `styled-components >= 5.0.0`

## Installation

```bash
npm install lcano-react-ui
```

```bash
yarn add lcano-react-ui
```

Ships ESM (`dist/esm`), CommonJS (`dist/cjs`), and TypeScript types (`dist/types`) — no
extra bundler configuration needed.

## Theming

Most components read colors from a styled-components theme shaped like `AppTheme`. Wrap
your app in a `ThemeProvider` with the library's default theme, or your own:

```tsx
import { ThemeProvider } from 'styled-components';
import { DEFAULT_THEME_SYSTEM } from 'lcano-react-ui';

<ThemeProvider theme={DEFAULT_THEME_SYSTEM}>
  <App />
</ThemeProvider>
```

```ts
interface AppTheme {
  title?: string;
  colors: {
    primary: string;
    secondary: string;
    tertiary: string;
    quaternary: string;
    white: string;
    // + black, gray, success, info, warning, on<Variant> and any custom keys
    [key: string]: string;
  };
  metrics?: {
    fontFamily?: string;
    radius?: string;                                       // buttons and form controls
    controlHeight?: { md?: string; lg?: string; xl?: string };
    focusWidth?: string;                                   // keyboard focus ring
  };
}
```

Components with a `variant`/`variantColor` prop (`VariantColor` = `'primary' | 'secondary' |
'tertiary' | 'quaternary' | 'success' | 'info' | 'warning'`) resolve it against `theme.colors`
at render time — any theme object with those keys works, including one built by your own app
(see [`ThemeSelector`](src/components/ThemeSelector/README.md) for switching between several
themes at runtime).

Text over a variant uses `white`. When a variant is too light for that, set its `on` color —
`onQuaternary: '#1a1a1a'` for `quaternary`, and so on. `getOnColor(theme, variant)` resolves it, and
`focusRing` is the keyboard focus style, both exported for your own components. `metrics` applies
to `Button`, `ButtonLink`, `TextField`, `CodeInput` and `ChoiceGroup`; everything in it is optional.

## Quick start

```tsx
import { ThemeProvider } from 'styled-components';
import { DEFAULT_THEME_SYSTEM, Button, Panel } from 'lcano-react-ui';

function App() {
  return (
    <ThemeProvider theme={DEFAULT_THEME_SYSTEM}>
      <Panel title="Welcome">
        <Button variant="success" description="Get started" onClick={() => {}} />
      </Panel>
    </ThemeProvider>
  );
}
```

## Components

Each component has its own README with the full prop table, usage examples, and notes on
gotchas/dependencies.

| Component | Description |
| --- | --- |
| [AccountSummary](src/components/AccountSummary/README.md) | Signed-in user row: avatar, name, log-out button |
| [ActionButton](src/components/ActionButton/README.md) | Floating action button with a hover-out options menu |
| [BadgeCard](src/components/BadgeCard/README.md) | Icon-tile list card for achievements/badges/collectibles |
| [Breadcrumb](src/components/Breadcrumb/README.md) | Scrollable breadcrumb trail |
| [Button](src/components/Button/README.md) | Themed icon/label button |
| [ButtonLink](src/components/ButtonLink/README.md) | Real link that looks like a `Button` |
| [ChoiceGroup](src/components/ChoiceGroup/README.md) | Single choice from large cards, on native radios |
| [CodeInput](src/components/CodeInput/README.md) | Short access code input |
| [ConfirmModal](src/components/ConfirmModal/README.md) | Preconfigured confirm/cancel modal |
| [Container](src/components/Container/README.md) | Generic themed `<div>` layout primitive |
| [DragDropFile](src/components/DragDropFile/README.md) | Single-file drag-and-drop upload zone |
| [FieldTextArea](src/components/FieldTextArea/README.md) | Labeled auto-growing textarea |
| [FieldValue](src/components/FieldValue/README.md) | Labeled input adapting to string/number/boolean/date/select |
| [GoogleSignInButton](src/components/GoogleSignInButton/README.md) | Google Identity Services sign-in button |
| [HighlightBox](src/components/HighlightBox/README.md) | Centered pill badge colored by variant |
| [IconButton](src/components/IconButton/README.md) | Circular icon-only button |
| [ImagePicker](src/components/ImagePicker/README.md) | Circular avatar with a file-picker overlay |
| [Loading](src/components/Loading/README.md) | Fullscreen spinner overlay |
| [Modal](src/components/Modal/README.md) | Generic centered modal dialog |
| [OptionGrid](src/components/OptionGrid/README.md) | Grid of selectable option cards, optional color swatch |
| [PaginatedGrid](src/components/PaginatedGrid/README.md) | CSS grid that paginates itself by row count |
| [Panel](src/components/Panel/README.md) | Titled content card with header/body/footer |
| [ProgressSteps](src/components/ProgressSteps/README.md) | One dot per finished step |
| [QrCode](src/components/QrCode/README.md) | Inline SVG QR code |
| [RailTabsNav](src/components/RailTabsNav/README.md) | App nav: icon rail on wide/landscape screens, labeled bottom tabs on narrow ones; optional colors, rail labels and router links |
| [SearchFilterRSQL](src/components/SearchFilterRSQL/README.md) | RSQL filter builder |
| [SearchPagination](src/components/SearchPagination/README.md) | Pagination controls for a `PagedResponse` |
| [SearchSelectField](src/components/SearchSelectField/README.md) | Async debounced search combobox |
| [SideNav](src/components/SideNav/README.md) | App nav: icon rail on wide screens, hamburger + drawer on narrow ones |
| [Stack](src/components/Stack/README.md) | Flexbox row/column layout with dividers |
| [SummaryCard](src/components/SummaryCard/README.md) | Small KPI/metric card |
| [Table](src/components/Table/README.md) | Data table with columns, pagination, row actions, responsive stacking |
| [Tabs](src/components/Tabs/README.md) | Uncontrolled tab bar |
| [TextField](src/components/TextField/README.md) | Labeled text input with help and error messages |
| [ThemeFavicon](src/components/ThemeFavicon/README.md) | Favicon that follows the active theme |
| [ThemeSelector](src/components/ThemeSelector/README.md) | Theme picker grid |
| [ToastNotification](src/components/ToastNotification/README.md) | Single toast card |
| [ToastStack](src/components/ToastStack/README.md) | Stacking, auto-dismissing notification queue |
| [ToggleSwitch](src/components/ToggleSwitch/README.md) | Two-option segmented control |

## Hooks & contexts

- [`useConfirmModal`, `useCopyFeedback`, `useFullscreen`, `useMediaQuery`,
  `usePrefersReducedMotion`, `useSyncedPreference`](src/hooks/README.md) — imperative helpers for `ConfirmModal` and
  clipboard copy feedback, fullscreen toggling, media-query matching, and a local-first
  preference synced with a server endpoint.
- [`ContextMessageProvider` / `useMessage`](src/contexts/README.md) — app-wide toast queue.

## Development

```bash
npm install
npm run verify        # types, build and behavior tests — run before every push
npm run test:browser  # layout checks in a real browser (once: npx playwright install chromium)
npm run gallery       # every component on one page (needs a previous npm run build)
```

`dist/` is build output and is **not** committed to this repo (see `.gitignore`) — it's
generated by CI and published to npm.

Browsers get one file per component (`dist/esm`) and `package.json` declares `"sideEffects": false`, so
an app only bundles the components it imports. For that to stay true, no file may do anything just by
being imported, such as registering a listener or changing the page.

### Safety net

Every PR runs the checks below. The `verificacao` check only passes when all of them do, and
publishing to npm runs them again.

| Check | Catches | Where |
| --- | --- | --- |
| Contract | A component, prop, accepted value, type or theme color removed, renamed or made required | `src/test/contract/` |
| Behavior | Clicks, typing, opening, closing, timers, returned values | `*.test.tsx` beside each component |
| Browser | Position, overflow, stacking and layout on phone, landscape phone and desktop | `browser/` |
| Real projects | A sample app on React 18 and 19, plus public projects that use the library | `consumers/` |

There are no snapshots: each test states the rule it protects, so a failure means a rule was
broken. Small purely visual changes (a slightly different spacing or shade) are not caught —
look at `npm run gallery` when changing styles.

When a test fails:

- **You did not mean to change that behavior** — fix the component, not the test.
- **You did, and existing projects keep working** — update the test in the same PR and say why.
- **It would break existing usage** — keep the old behavior as the default and add an optional
  prop. If that is not possible, it belongs in the next major version.

New props go into `complete` in `src/test/contract/usage.tsx`, and new components also need an
example in `browser/examples.tsx`. Tests marked `DEFEITO CONHECIDO` document a known bug as it
behaves today; fixing the bug means changing that test.

To try the current code in any project, without changing the project:

```bash
npm run consumer -- ../my-project typecheck build
```

### Releasing

`main` only changes through PRs, so the version goes in the PR and the tag comes after the merge:

```bash
# in the PR branch
npm version minor --no-git-tag-version   # or patch / major

# after the merge
git checkout main && git pull
git tag v2.5.0 && git push origin v2.5.0   # same number as package.json
```

The tag publishes to npm, as long as it points to a commit on `main` and matches `package.json`.
Publishing uses npm's [Trusted Publisher](https://docs.npmjs.com/trusted-publishers), registered for
`publish.yml` in the package settings on npm, so there is no token to renew.

## License

MIT
