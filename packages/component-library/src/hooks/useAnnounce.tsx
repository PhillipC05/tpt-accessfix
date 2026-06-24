import { useRef, useCallback } from 'react';

type AnnouncePriority = 'polite' | 'assertive';

export function useAnnounce() {
  const politeRef = useRef<HTMLDivElement | null>(null);
  const assertiveRef = useRef<HTMLDivElement | null>(null);

  const announce = useCallback((message: string, priority: AnnouncePriority = 'polite') => {
    const container = priority === 'assertive' ? assertiveRef.current : politeRef.current;
    if (container) {
      container.textContent = '';
      requestAnimationFrame(() => {
        container.textContent = message;
      });
    }
  }, []);

  const Announcer = () => (
    <>
      <div
        ref={politeRef}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: '0',
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: '0',
        }}
      />
      <div
        ref={assertiveRef}
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: '0',
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: '0',
        }}
      />
    </>
  );

  return { announce, Announcer };
}