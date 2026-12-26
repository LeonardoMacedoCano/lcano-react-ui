import type { AppTheme } from '../styles/theme.types';
import type { ControlSize } from '../types';

/** Internal: measures shared by the controls that accept `size`. */
const HEIGHT: Record<ControlSize, string> = { md: '44px', lg: '56px', xl: '64px' };

export const CONTROL_FONT_SIZE: Record<ControlSize, string> = { md: '1rem', lg: '1.125rem', xl: '1.25rem' };
export const CONTROL_PADDING: Record<ControlSize, string> = { md: '16px', lg: '20px', xl: '28px' };

export const getControlHeight = (theme: AppTheme, size: ControlSize) => theme.metrics?.controlHeight?.[size] ?? HEIGHT[size];
export const getControlRadius = (theme: AppTheme) => theme.metrics?.radius ?? '6px';
