# ChoiceGroup

Pick one option from a few large cards. Built on native radios: arrow keys, touch and screen
readers work as in any form. Generic over the option value type.

## Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | yes | — | Question or name of the group. |
| `options` | `ChoiceGroupOption<T>[]` (`{ value: T; label: string; icon?: ReactNode; disabled?: boolean }`) | yes | — | Options. |
| `value` | `T` | no | — | Selected value; leave undefined while nothing is chosen. |
| `onChange` | `(value: T) => void` | yes | — | Called with the chosen value. |
| `size` | `'md' \| 'lg' \| 'xl'` | no | `'md'` | Minimum height of 44, 56 or 64px. |
| `direction` | `'row' \| 'column'` | no | `'row'` | Rows wrap when they run out of width. |
| `disabled` | `boolean` | no | `false` | Disables the whole group. |

## Usage

```tsx
import { ChoiceGroup } from 'lcano-react-ui';

<ChoiceGroup
  label="Text size"
  value={size}
  onChange={setSize}
  options={[{ value: 'normal', label: 'Normal' }, { value: 'large', label: 'Large' }]}
/>
```

## Notes

- The chosen card also gets a check mark, so the choice never depends on color alone.
- Requires a styled-components `ThemeProvider` ancestor, see the
  [main README](../../../README.md#theming).
