import { useEffect } from 'react';

let locks = 0;
let restore = () => {};

const lock = () => {
  const { documentElement: root, body } = document;
  const previous = { overflow: root.style.overflow, paddingRight: body.style.paddingRight };
  const scrollbar = window.innerWidth - root.clientWidth;
  root.style.overflow = 'hidden';
  // The scrollbar goes away: keep its space, so the page behind does not jump sideways.
  if (scrollbar > 0) body.style.paddingRight = `${(parseFloat(getComputedStyle(body).paddingRight) || 0) + scrollbar}px`;
  return () => {
    root.style.overflow = previous.overflow;
    body.style.paddingRight = previous.paddingRight;
  };
};

/** Keeps the page still while a dialog is open. With several open, the page is released when the last one closes. */
export const useScrollLock = (isLocked: boolean) => {
  useEffect(() => {
    if (!isLocked) return;
    if (locks === 0) restore = lock();
    locks += 1;
    return () => {
      locks -= 1;
      if (locks === 0) restore();
    };
  }, [isLocked]);
};
