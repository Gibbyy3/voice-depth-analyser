import { ANALYSIS_CONFIG } from "./config";
import { detectPitch } from "./pitchDetection";
import { smoothPitch } from "./smoothing";

export type PitchFrame = {
  timestamp: number;
  pitchHz: number | null;
  confidence: number;
  rms: number;
  isVoiced: boolean;
  waveform: Float32Array;
};

export type AudioAnalyzerHandles = {
  cleanup: () => void;
};

type SetupMicrophoneAnalyzerArgs = {
  onFrame: (frame: PitchFrame) => void;
};

export const setupMicrophoneAnalyzer = async ({
  onFrame,
}: SetupMicrophoneAnalyzerArgs): Promise<AudioAnalyzerHandles> => {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: false,
    },
  });

  const audioContext = new AudioContext();
  const source = audioContext.createMediaStreamSource(stream);
  const analyser = audioContext.createAnalyser();

  analyser.fftSize = ANALYSIS_CONFIG.sampleSize;
  analyser.smoothingTimeConstant = 0.82;
  source.connect(analyser);

  const waveform = new Float32Array(analyser.fftSize);
  const smoothedPitches: number[] = [];
  let rafId = 0;

  const tick = () => {
    analyser.getFloatTimeDomainData(waveform);
    const frameWaveform = waveform.slice();
    const detection = detectPitch(frameWaveform, audioContext.sampleRate);

    if (detection.pitchHz !== null) {
      smoothedPitches.push(detection.pitchHz);
      if (smoothedPitches.length > ANALYSIS_CONFIG.smoothingWindow) {
        smoothedPitches.shift();
      }
    }

    const smoothedPitch =
      detection.pitchHz !== null
        ? smoothPitch(smoothedPitches, ANALYSIS_CONFIG.smoothingWindow)
        : null;

    onFrame({
      timestamp: performance.now(),
      pitchHz: smoothedPitch,
      confidence: detection.clarity,
      rms: detection.rms,
      isVoiced: detection.isVoiced,
      waveform: frameWaveform,
    });

    rafId = window.requestAnimationFrame(tick);
  };

  rafId = window.requestAnimationFrame(tick);

  return {
    cleanup: () => {
      window.cancelAnimationFrame(rafId);
      source.disconnect();
      analyser.disconnect();
      stream.getTracks().forEach((track) => track.stop());
      void audioContext.close();
    },
  };
};
