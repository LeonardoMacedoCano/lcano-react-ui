import { useEffect, useRef } from 'react';

interface DialogKeyboardOptions {
  isOpen: boolean;
  onClose: () => void;
  closeOnEsc: boolean;
  trapFocus: boolean;
}

/** Open dialogs, oldest first: only the last one reacts to the keyboard. */
const openDialogs: object[] = [];

const TAB_STOPS = 'a[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable="true"], [tabindex]';

const isRadio = (el: Element | null): el is HTMLInputElement => el instanceof HTMLInputElement && el.type === 'radio' && !!el.name;

const isAvailable = (el: HTMLElement) =>
  el.tabIndex >= 0 && !el.matches(':disabled, input[type="hidden"]') &&
  // Not available in every browser; without it, assume visible.
  (el.checkVisibility?.({ visibilityProperty: true, checkVisibilityCSS: true } as CheckVisibilityOptions) ?? true);

/** Elements Tab stops at, in order. A group of radios is a single stop: the checked one, or the first. */
const getTabStops = (dialog: HTMLElement): HTMLElement[] => {
  const available = Array.from(dialog.querySelectorAll<HTMLElement>(TAB_STOPS)).filter(isAvailable);
  return available.filter((el) => {
    if (!isRadio(el)) return true;
    const group = available.filter((other) => isRadio(other) && other.name === el.name && other.form === el.form) as HTMLInputElement[];
    return el === (group.find((radio) => radio.checked) ?? group[0]);
  });
};

const isAt = (stop: HTMLElement, active: Element | null) =>
  stop === active || (isRadio(stop) && isRadio(active) && stop.name === active.name && stop.form === active.form);

export const useDialogKeyboard = ({ isOpen, onClose, closeOnEsc, trapFocus }: DialogKeyboardOptions) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<Element | null>(null);
  const wasOpen = useRef(false);
  const latest = useRef({ onClose, closeOnEsc, trapFocus });
  latest.current = { onClose, closeOnEsc, trapFocus };

  // Read while rendering: by the time effects run, an autoFocus inside the dialog has already taken the focus.
  if (isOpen && !wasOpen.current && typeof document !== 'undefined') previousFocus.current = document.activeElement;
  wasOpen.current = isOpen;

  useEffect(() => {
    if (!isOpen) return;
    const dialog = {};
    openDialogs.push(dialog);

    const handleKeyDown = (event: KeyboardEvent) => {
      const options = latest.current;
      if (openDialogs[openDialogs.length - 1] !== dialog || event.defaultPrevented || event.isComposing) return;
      if (event.key === 'Escape' && options.closeOnEsc) {
        options.onClose();
        return;
      }
      const container = dialogRef.current;
      if (event.key !== 'Tab' || !options.trapFocus || !container) return;

      const active = document.activeElement;
      const stops = getTabStops(container);
      const first = stops[0] ?? container;
      const last = stops[stops.length - 1] ?? container;
      const isOutside = !container.contains(active);
      if (event.shiftKey ? isOutside || active === container || isAt(first, active) : isOutside || isAt(last, active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      openDialogs.splice(openDialogs.indexOf(dialog), 1);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !trapFocus) return;
    const container = dialogRef.current;
    if (container && !container.contains(document.activeElement)) container.focus();
    return () => {
      const active = document.activeElement;
      const previous = previousFocus.current;
      // Someone may have moved the focus elsewhere on purpose while closing.
      const isFree = !active || active === document.body || !!container?.contains(active);
      if (isFree && previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [isOpen, trapFocus]);

  return dialogRef;
};
