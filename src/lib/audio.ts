// Output sample rate for saved laughs: plenty for voice, and keeps a
// 30-second mono WAV around 1.4 MB.
const OUTPUT_SAMPLE_RATE = 24000;

// Decodes a recording, audio file, or video file (its soundtrack) into raw audio
export async function decodeAudio(blob: Blob): Promise<AudioBuffer> {
  const ctx = new AudioContext();
  try {
    return await ctx.decodeAudioData(await blob.arrayBuffer());
  } finally {
    ctx.close();
  }
}

// Cuts [start, end] out of the buffer, mixes to mono, and returns a WAV file.
// WAV (unlike browser-recorded WebM) always carries a correct duration.
export async function renderTrimmedWav(
  buffer: AudioBuffer,
  start: number,
  end: number
): Promise<Blob> {
  const seconds = Math.max(0.1, end - start);
  const length = Math.ceil(seconds * OUTPUT_SAMPLE_RATE);
  const offline = new OfflineAudioContext(1, length, OUTPUT_SAMPLE_RATE);
  const source = offline.createBufferSource();
  source.buffer = buffer;
  source.connect(offline.destination);
  source.start(0, start, seconds);
  const rendered = await offline.startRendering();
  return encodeWav(rendered.getChannelData(0), OUTPUT_SAMPLE_RATE);
}

function encodeWav(samples: Float32Array, sampleRate: number): Blob {
  const dataSize = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true); // fmt chunk size
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeString(36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  return new Blob([buffer], { type: "audio/wav" });
}
