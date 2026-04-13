const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

export const getNoteNameFromFrequency = (frequency: number | null) => {
  if (!frequency || frequency <= 0) {
    return null;
  }

  const midi = Math.round(12 * Math.log2(frequency / 440) + 69);
  const noteIndex = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${NOTE_NAMES[noteIndex]}${octave}`;
};
