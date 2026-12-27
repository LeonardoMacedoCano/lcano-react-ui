# ButtonLink

Looks exactly like [`Button`](../Button/README.md), but is a real link. Use it when the click only takes the
person somewhere else: it opens in a new tab with Ctrl or the middle button, shows its address and can be copied.

## Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `as` | `React.ElementType` | no | `'a'` | Link component of your router, such as `Link` from react-router. |
| `variant`, `width`, `height`, `icon`, `description`, `hint`, `disabledHover`, `size`, `style` | | no | — | Same as [`Button`](../Button/README.md#props). |
| ...rest | props of `as` | no | — | Forwarded to the link: `href`, or `to` with a router link. |

## Usage

```tsx
import { ButtonLink } from 'lcano-react-ui';
import { Link } from 'react-router';

<ButtonLink href="https://example.com" size="lg" variant="info" description="Open the site" />
<ButtonLink as={Link} to="/settings" size="lg" variant="info" description="Settings" />
```

## Notes

- For an action on the current screen (save, delete, open a dialog), use `Button`.
- Requires a styled-components `ThemeProvider` ancestor, see the [main README](../../../README.md#theming).
