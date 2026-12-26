import * as React from 'react';

// React 16 and 17 have no useId. The name is computed so bundlers don't complain that the export is missing there.
const nativeUseId = (React as unknown as Record<string, (() => string) | undefined>)['useId'.toString()];

let count = 0;
const useCountedId = () => React.useState(() => `lcano-${++count}`)[0];

/** Internal: an id that is unique on the page and never changes, to tie labels to fields. */
export const useStableId: () => string = nativeUseId ?? useCountedId;
