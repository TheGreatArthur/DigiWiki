/** Global shortcuts must not fight with native controls (B2, B12). */
export function shouldHandleKey(key: string, target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  const tag = el?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable) return false;
  if ((key === 'Enter' || key === ' ') && (tag === 'BUTTON' || tag === 'A')) return false;
  return ['q', 'e', 'r', '1', '2', '3', '4', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'Escape'].includes(
    key.length === 1 ? key.toLowerCase() : key,
  );
}
