import { useEffect, useState } from 'react';

// `value` once it has stayed the same for `delayMs`. Pass a primitive, or a value whose
// identity only changes with its content.
export const useDebouncedValue = <T>(value: T, delayMs: number): T => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debounced;
};
