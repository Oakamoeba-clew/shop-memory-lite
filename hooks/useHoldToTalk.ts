import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';

const SHOP_PHRASES = [
  'Haas',
  'VF-2',
  'Swiss',
  'CMM',
  'RFQ',
  'ITAR',
  'AS9100',
  'Inconel',
  'titanium',
  'spindle',
  'bar stock',
  'first article',
  'lead time',
  'quote',
];

export type SpeechStatus = 'idle' | 'listening' | 'unavailable' | 'denied';

type CaptureOptions = {
  onFinal?: (transcript: string, onDevice: boolean) => void;
};

export function useHoldToTalk(options: CaptureOptions = {}) {
  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [onDevice, setOnDevice] = useState(Platform.OS !== 'web');
  const onDeviceRef = useRef(Platform.OS !== 'web');
  const onFinalRef = useRef(options.onFinal);
  onFinalRef.current = options.onFinal;
  const transcriptRef = useRef('');
  const sessionOpen = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const supported = ExpoSpeechRecognitionModule.isRecognitionAvailable();
        if (!supported) {
          if (!cancelled) setStatus('unavailable');
          return;
        }
        const device = ExpoSpeechRecognitionModule.supportsOnDeviceRecognition?.() ?? Platform.OS !== 'web';
        if (!cancelled) {
          setOnDevice(Boolean(device) && Platform.OS !== 'web');
          onDeviceRef.current = Boolean(device) && Platform.OS !== 'web';
        }
      } catch {
        if (!cancelled) setStatus('unavailable');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useSpeechRecognitionEvent('start', () => {
    setStatus('listening');
    setError(null);
  });

  useSpeechRecognitionEvent('end', () => {
    setStatus((current) => (current === 'denied' || current === 'unavailable' ? current : 'idle'));
    if (!sessionOpen.current) return;
    sessionOpen.current = false;
    const text = transcriptRef.current.trim();
    if (text) onFinalRef.current?.(text, onDeviceRef.current);
  });

  useSpeechRecognitionEvent('result', (event) => {
    const next = event.results?.[0]?.transcript ?? '';
    transcriptRef.current = next;
    setTranscript(next);
  });

  useSpeechRecognitionEvent('error', (event) => {
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      setStatus('denied');
      setError('Microphone permission is off. Type the note instead.');
      return;
    }
    if (event.error === 'no-speech' || event.error === 'aborted') {
      setStatus('idle');
      return;
    }
    setStatus('idle');
    setError(event.message || 'Speech did not come through. Try again, or type it.');
  });

  const start = useCallback(async () => {
    setError(null);
    setTranscript('');
    transcriptRef.current = '';
    try {
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        setStatus('denied');
        setError('Microphone permission is off. Type the note instead.');
        return;
      }
      const preferOnDevice =
        Platform.OS !== 'web' &&
        (ExpoSpeechRecognitionModule.supportsOnDeviceRecognition?.() ?? true);
      onDeviceRef.current = preferOnDevice;
      setOnDevice(preferOnDevice);
      sessionOpen.current = true;
      ExpoSpeechRecognitionModule.start({
        lang: 'en-US',
        interimResults: true,
        continuous: true,
        addsPunctuation: true,
        requiresOnDeviceRecognition: preferOnDevice,
        contextualStrings: SHOP_PHRASES,
      });
    } catch {
      setStatus('unavailable');
      setError('On-device speech is not available in this preview. Type the note instead.');
    }
  }, []);

  const stop = useCallback(() => {
    try {
      ExpoSpeechRecognitionModule.stop();
    } catch {
      setStatus('idle');
    }
  }, []);

  const abort = useCallback(() => {
    try {
      ExpoSpeechRecognitionModule.abort();
    } catch {
      // ignore
    }
    sessionOpen.current = false;
    setTranscript('');
    transcriptRef.current = '';
    setStatus('idle');
  }, []);

  return {
    status,
    transcript,
    error,
    onDevice,
    start,
    stop,
    abort,
    setError,
  };
}
