import { useEffect, useRef, useState } from 'react';
import { ControlSize } from '../../types';
import { TextField } from '../TextField';

const LETTERS_AND_DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export interface CodeInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Called once each time typing or pasting fills the code. */
  onComplete?: (value: string) => void;
  length?: number;
  /** Characters kept; anything else is dropped. Letters are compared in upper case. */
  allowedChars?: string;
  error?: string;
  helperText?: string;
  size?: ControlSize;
  width?: string;
  disabled?: boolean;
  autoFocus?: boolean;
}

const CodeInput = ({
  value,
  onChange,
  onComplete,
  length = 6,
  allowedChars = LETTERS_AND_DIGITS,
  size = 'lg',
  ...props
}: CodeInputProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  const [, refresh] = useState(0);
  const allowed = allowedChars.toUpperCase();
  const clean = (text: string) => Array.from(text.toUpperCase()).filter((char) => allowed.includes(char)).slice(0, length).join('');

  // Changing the typed text sends the caret to the end; put it back where the person was editing.
  useEffect(() => {
    if (caret.current === null) return;
    inputRef.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  const handleChange = (typed: string) => {
    const next = clean(typed);
    caret.current = clean(typed.slice(0, inputRef.current?.selectionStart ?? typed.length)).length;
    refresh((n) => n + 1); // a refused character changes no value, but the caret still has to be put back
    if (next === value) return;
    onChange(next);
    if (next.length === length) onComplete?.(next);
  };

  return (
    <TextField
      {...props}
      ref={inputRef}
      value={value}
      onChange={handleChange}
      size={size}
      autoComplete="off"
      autoCapitalize="characters"
      autoCorrect="off"
      spellCheck={false}
      inputMode={/^\d+$/.test(allowed) ? 'numeric' : 'text'}
      style={{ textAlign: 'center', fontWeight: 700, letterSpacing: '0.3em' }}
    />
  );
};

export default CodeInput;
