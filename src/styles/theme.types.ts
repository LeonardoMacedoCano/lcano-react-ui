import type { ControlSize } from '../types';

export interface AppThemeMetrics {
  fontFamily?: string;
  /** Corner radius of buttons and form controls. */
  radius?: string;
  /** Minimum height of each control size. */
  controlHeight?: Partial<Record<ControlSize, string>>;
  /** Thickness of the keyboard focus ring. */
  focusWidth?: string;
}

export interface AppTheme {
  title?: string;
  colors: {
    primary: string;
    secondary: string;
    tertiary: string;
    quaternary: string;
    white: string;
    /** Besides the base colors, `on<Variant>` (e.g. `onQuaternary`) sets the text color over that variant. */
    [key: string]: string;
  };
  metrics?: AppThemeMetrics;
}
