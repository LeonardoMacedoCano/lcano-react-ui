# CodeInput

Single input for a short access code: upper-cases, drops characters that are not allowed and
reports when the code is complete. Accepts pasted codes with dashes or spaces.

## Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | yes | — | Visible label. |
| `value` | `string` | yes | — | Controlled value. |
| `onChange` | `(value: string) => void` | yes | — | Receives the cleaned code. |
| `onComplete` | `(value: string) => void` | no | — | Called when typing or pasting fills the code. |
| `length` | `number` | no | `6` | Number of characters. |
| `allowedChars` | `string` | no | letters and digits | Characters kept, compared in upper case. Only digits opens the numeric keyboard. |
| `error`, `helperText`, `width` | — | no | — | See [`TextField`](../TextField/README.md). |
| `size` | `'md' \| 'lg' \| 'xl'` | no | `'lg'` | See `TextField`. |
| `disabled`, `autoFocus` | `boolean` | no | `false` | Native behavior. |

## Usage

```tsx
import { CodeInput } from 'lcano-react-ui';

// leaves out characters that look alike, such as 0/O and 1/I
<CodeInput
  label="Code"
  value={code}
  onChange={setCode}
  onComplete={join}
  allowedChars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
/>
```

## Notes

- It is one real input rather than one box per character, so paste, screen readers and
  correcting in the middle work as usual.
- Requires a styled-components `ThemeProvider` ancestor, see the
  [main README](../../../README.md#theming).
