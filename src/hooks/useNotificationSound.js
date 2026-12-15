import { useCallback, useEffect, useRef } from 'react';

/**
 * Campana de dos tonos generada con Web Audio API.
 * No requiere archivos de audio ni dependencias adicionales.
 */
export function useNotificationSound() {
  const contextRef = useRef(null);

  const ensureContext = useCallback(() => {
    if (typeof window === 'undefined') return null;

    const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContextClass) return null;

    if (!contextRef.current) {
      contextRef.current = new AudioContextClass();
    }

    if (contextRef.current.state === 'suspended') {
      contextRef.current.resume().catch(() => {});
    }

    return contextRef.current;
  }, []);

  const unlock = useCallback(() => {
    ensureContext();
  }, [ensureContext]);

  const play = useCallback(() => {
    const context = ensureContext();
    if (!context) return;

    const now = context.currentTime;
    const notes = [880, 1174.66];

    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = now + index * 0.18;

      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.38);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.42);
    });
  }, [ensureContext]);

  useEffect(
    () => () => {
      contextRef.current?.close?.().catch(() => {});
      contextRef.current = null;
    },
    [],
  );

  return { play, unlock };
}
