import { createAudioPlayer } from 'expo-audio';

/**
 * Menghasilkan file WAV PCM 16-bit mono kecil secara lokal (tanpa file audio eksternal)
 * untuk efek suara umpan balik yang ringan dan responsif.
 */
function buildToneDataUri(frequencies: number[], durationMs: number, volume = 0.25): string {
  const sampleRate = 8000;
  const totalSamples = Math.floor((sampleRate * durationMs) / 1000);
  const dataSize = totalSamples * 2;
  const buffer = new Uint8Array(44 + dataSize);
  const view = new DataView(buffer.buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      buffer[offset + i] = str.charCodeAt(i);
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const segmentLen = Math.max(1, Math.floor(totalSamples / frequencies.length));
  for (let i = 0; i < totalSamples; i++) {
    const freqIdx = Math.min(frequencies.length - 1, Math.floor(i / segmentLen));
    const freq = frequencies[freqIdx] ?? 440;
    const t = i / sampleRate;
    const envelope = Math.min(1, i / 120) * Math.max(0, 1 - i / totalSamples);
    const sample = Math.sin(2 * Math.PI * freq * t) * volume * envelope;
    view.setInt16(44 + i * 2, Math.max(-32767, Math.min(32767, Math.round(sample * 32767))), true);
  }

  // Base64 encode tanpa ketergantungan Buffer Node
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let base64 = '';
  for (let i = 0; i < buffer.length; i += 3) {
    const a = buffer[i] ?? 0;
    const b = buffer[i + 1] ?? 0;
    const c = buffer[i + 2] ?? 0;
    const triplet = (a << 16) | (b << 8) | c;
    base64 += chars[(triplet >> 18) & 63];
    base64 += chars[(triplet >> 12) & 63];
    base64 += i + 1 < buffer.length ? chars[(triplet >> 6) & 63] : '=';
    base64 += i + 2 < buffer.length ? chars[triplet & 63] : '=';
  }

  return `data:audio/wav;base64,${base64}`;
}

const SOUND_URIS = {
  correct: buildToneDataUri([523.25, 659.25], 210, 0.25),
  wrong: buildToneDataUri([260, 195], 240, 0.25),
  celebrate: buildToneDataUri([523.25, 659.25, 783.99, 1046.5], 420, 0.28),
  tap: buildToneDataUri([440], 60, 0.14),
};

export type SoundEffectType = keyof typeof SOUND_URIS;

export async function playGameSound(type: SoundEffectType, enabled: boolean): Promise<void> {
  if (!enabled) return;
  try {
    const player = createAudioPlayer({ uri: SOUND_URIS[type] });
    player.play();
    setTimeout(() => {
      try {
        player.remove();
      } catch {
        // ignore
      }
    }, 900);
  } catch {
    // Abaikan diam-diam bila audio hardware sedang sibuk
  }
}
