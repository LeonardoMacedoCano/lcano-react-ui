# ProgressSteps

One dot per step, filled as steps are finished.

## Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `current` | `number` | yes | — | Steps finished; kept between 0 and `total`. |
| `total` | `number` | yes | — | Number of steps. |
| `label` | `string` | yes | — | Name announced by screen readers. |
| `locale` | `Locale` (`'pt' \| 'en'`) | no | `'pt'` | Language of the announced progress ("3 de 8"). |
| `size` | `string` | no | `'14px'` | Diameter of each dot. |

## Usage

```tsx
import { ProgressSteps } from 'lcano-react-ui';

<ProgressSteps label="Progress" current={3} total={8} />
```

## Notes

- Dots wrap when they don't fit; meant for up to a few dozen steps.
- Requires a styled-components `ThemeProvider` ancestor, see the
  [main README](../../../README.md#theming).
