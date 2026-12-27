import { useSyncExternalStore } from 'react';
import { audio } from '@/engine/audio/AudioManager';

export function useMuted() {
  return useSyncExternalStore(audio.subscribe, audio.isMuted, audio.isMuted);
}
