# TextField

Labeled single-line text input with help and error messages tied to the field for screen
readers. Accepts any native `<input>` prop and a `ref`.

## Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | yes | — | Visible label. |
| `value` | `string` | yes | — | Controlled value. |
| `onChange` | `(value: string) => void` | no | — | Receives the text, not the event. Without it, the field is read-only. |
| `error` | `string` | no | — | Error message; also marks the field as invalid. |
| `helperText` | `string` | no | — | Help shown below the field. |
| `size` | `'md' \| 'lg' \| 'xl'` | no | `'md'` | Minimum height of 44, 56 or 64px. |
| `width` | `string` | no | `'100%'` | CSS width. |
| ...rest | `InputHTMLAttributes` | no | — | Forwarded to the `<input>` (`type`, `maxLength`, `onBlur`, ...). |

## Usage

```tsx
import { TextField } from 'lcano-react-ui';

<TextField label="Title" value={title} onChange={setTitle} error={title ? undefined : 'Required'} />
```

## Notes

- For numbers, dates, selects or booleans, use [`FieldValue`](../FieldValue/README.md).
- The error uses `theme.colors.warning`.
- Requires a styled-components `ThemeProvider` ancestor, see the
  [main README](../../../README.md#theming).
