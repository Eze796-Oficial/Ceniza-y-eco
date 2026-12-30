import { TrackId, VoiceId } from './types';

// Musical note helper (MIDI -> Hz)
function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export type InstrumentId =
  | 'chiptune'
  | 'guitar'
  | 'piano'
  | 'musicbox'
  | 'strings'
  | 'organ'
  | 'bell'
  | 'pizzicato'
  | 'brass'
  | 'slapbass'
  | 'flute'
  | 'harp';

interface TrackPattern {
  bpm: number;
  stepsPerBeat: number;
  length: number;
  leadWave: OscillatorType;
  leadInst?: InstrumentId;
  leadVol: number;
  lead: (number | null)[];
  bassWave: OscillatorType;
  bassInst?: InstrumentId;
  bassVol: number;
  bass: (number | null)[];
  arpWave?: OscillatorType;
  arpInst?: InstrumentId;
  arpVol?: number;
  arp?: (number | null)[];
  counterInst?: InstrumentId;
  counterVol?: number;
  counter?: (number | null)[];
  drums?: ('k' | 's' | 'h' | 't' | 'p' | null)[];
  drumVol?: number;
}

// Hand-composed emotional monochrome chiptune leitmotifs (D minor / A minor / F# minor)
const TRACKS: Record<Exclude<TrackId, 'none'>, TrackPattern> = {
  // Haunting music-box waltz ("Nana de Ceniza")
  title: {
    bpm: 92,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadVol: 0.14,
    lead: [
      74, null, 77, null, 81, null, 79, 77,
      76, null, null, null, 72, null, 74, null,
      70, null, 74, null, 77, null, 76, 74,
      72, null, null, null, 69, null, null, null,
    ],
    bassWave: 'sine',
    bassVol: 0.13,
    bass: [
      50, null, null, null, 57, null, null, null,
      48, null, null, null, 55, null, null, null,
      46, null, null, null, 53, null, null, null,
      45, null, null, null, 52, null, null, null,
    ],
    arpWave: 'triangle',
    arpVol: 0.045,
    arp: [
      62, 65, 69, 65, 62, 65, 69, 65,
      60, 64, 67, 64, 60, 64, 67, 64,
      58, 62, 65, 62, 58, 62, 65, 62,
      57, 61, 64, 61, 57, 60, 64, 60,
    ],
  },

  ruins: {
    bpm: 100,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadVol: 0.11,
    lead: [
      69, null, 72, null, 76, null, null, 74,
      72, null, 71, null, 69, null, null, null,
      65, null, 69, null, 72, null, null, 71,
      69, null, 67, null, 64, null, null, null,
    ],
    bassWave: 'triangle',
    bassVol: 0.11,
    bass: [
      45, null, null, null, 52, null, null, null,
      45, null, null, null, 52, null, null, null,
      41, null, null, null, 48, null, null, null,
      43, null, null, null, 40, null, null, null,
    ],
    arpWave: 'sine',
    arpVol: 0.05,
    arp: [
      57, 60, 64, 69, 64, 60, 57, null,
      57, 60, 64, 69, 64, 60, 57, null,
      53, 57, 60, 65, 60, 57, 53, null,
      55, 59, 62, 67, 52, 56, 59, 64,
    ],
  },

  forest: {
    bpm: 118,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'square',
    leadVol: 0.06,
    lead: [
      74, null, 77, 79, 81, null, 77, null,
      76, null, 74, 72, 74, null, null, null,
      70, null, 74, 76, 77, null, 74, null,
      72, null, 70, 69, 72, null, 76, null,
    ],
    bassWave: 'triangle',
    bassVol: 0.11,
    bass: [
      50, null, 57, null, 50, null, 57, null,
      48, null, 55, null, 48, null, 55, null,
      46, null, 53, null, 46, null, 53, null,
      45, null, 52, null, 45, null, 57, null,
    ],
    drums: [
      null, null, 'h', null, null, null, 'h', null,
      null, null, 'h', null, null, null, 'h', 'h',
      null, null, 'h', null, null, null, 'h', null,
      null, null, 'h', null, 's', null, 'h', null,
    ],
    drumVol: 0.05,
  },

  clock: {
    bpm: 112,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'square',
    leadVol: 0.055,
    lead: [
      69, null, 68, null, 69, null, 72, null,
      71, null, 68, null, 64, null, null, null,
      69, null, 72, null, 74, null, 76, null,
      75, null, 71, null, 68, null, 64, null,
    ],
    bassWave: 'sawtooth',
    bassVol: 0.055,
    bass: [
      45, null, null, 45, 52, null, null, null,
      44, null, null, 44, 51, null, null, null,
      45, null, null, 45, 53, null, null, null,
      47, null, null, 47, 52, null, 51, null,
    ],
    drums: [
      't', null, 'h', null, 't', null, 'h', null,
      't', null, 'h', null, 't', null, 's', null,
      't', null, 'h', null, 't', null, 'h', null,
      't', null, 'h', null, 't', 't', 's', null,
    ],
    drumVol: 0.08,
  },

  sanctuary: {
    bpm: 78,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sine',
    leadVol: 0.14,
    lead: [
      74, null, null, null, 77, null, null, null,
      81, null, null, null, 79, null, 77, null,
      76, null, null, null, 72, null, null, null,
      74, null, null, null, null, null, null, null,
    ],
    bassWave: 'triangle',
    bassVol: 0.12,
    bass: [
      50, null, null, null, null, null, null, null,
      46, null, null, null, null, null, null, null,
      48, null, null, null, null, null, null, null,
      45, null, null, null, null, null, null, null,
    ],
    arpWave: 'sine',
    arpVol: 0.045,
    arp: [
      62, null, 69, null, 65, null, 74, null,
      58, null, 65, null, 62, null, 70, null,
      60, null, 67, null, 64, null, 72, null,
      57, null, 64, null, 61, null, 69, null,
    ],
  },

  secret: {
    bpm: 86,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sine',
    leadVol: 0.12,
    lead: [
      81, null, 79, null, 75, null, null, null,
      74, null, 71, null, 75, null, null, null,
      83, null, 81, null, 79, null, null, null,
      74, null, 69, null, null, null, null, null,
    ],
    bassWave: 'sine',
    bassVol: 0.1,
    bass: [
      45, null, null, null, 52, null, null, null,
      43, null, null, null, 50, null, null, null,
      41, null, null, null, 48, null, null, null,
      40, null, null, null, 47, null, null, null,
    ],
  },

  battle_normal: {
    bpm: 136,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'square',
    leadVol: 0.065,
    lead: [
      69, 69, 72, null, 76, null, 74, 72,
      71, null, 69, null, 64, null, null, null,
      69, 69, 72, null, 77, null, 76, 74,
      76, null, 74, 71, 72, null, null, null,
    ],
    bassWave: 'triangle',
    bassVol: 0.12,
    bass: [
      45, 45, 52, 45, 45, 45, 52, 45,
      40, 40, 47, 40, 40, 40, 47, 40,
      41, 41, 48, 41, 41, 41, 48, 41,
      43, 43, 50, 43, 40, 40, 44, 47,
    ],
    drums: [
      'k', null, 'h', null, 's', null, 'h', null,
      'k', 'k', 'h', null, 's', null, 'h', null,
      'k', null, 'h', null, 's', null, 'h', null,
      'k', null, 'h', 's', 'k', 's', 'h', 'h',
    ],
    drumVol: 0.09,
  },

  boss_mora: {
    bpm: 132,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadVol: 0.14,
    lead: [
      74, null, 77, 81, 82, 81, 77, null,
      76, null, 74, 72, 74, null, 69, null,
      70, null, 74, 77, 79, 77, 74, null,
      76, null, 72, 74, 73, null, 69, null,
    ],
    bassWave: 'sawtooth',
    bassVol: 0.06,
    bass: [
      50, 50, 50, null, 57, 50, 50, null,
      48, 48, 48, null, 55, 48, 48, null,
      46, 46, 46, null, 53, 46, 46, null,
      45, 45, 52, 45, 49, null, 45, null,
    ],
    arpWave: 'square',
    arpVol: 0.032,
    arp: [
      62, 65, 69, 74, 69, 65, 62, 65,
      60, 64, 67, 72, 67, 64, 60, 64,
      58, 62, 65, 70, 65, 62, 58, 62,
      57, 61, 64, 69, 64, 61, 57, 61,
    ],
    drums: [
      'k', null, 'h', 'h', 's', null, 'h', null,
      'k', 'k', 'h', null, 's', null, 'h', 's',
      'k', null, 'h', 'h', 's', null, 'h', null,
      'k', null, 's', 'k', 's', 's', 'k', 's',
    ],
    drumVol: 0.1,
  },

  boss_vesper: {
    bpm: 146,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'square',
    leadVol: 0.068,
    lead: [
      76, 75, 76, 79, 83, null, 79, 76,
      78, null, 76, 75, 71, null, null, null,
      72, 71, 72, 76, 79, null, 76, 72,
      75, null, 71, 75, 78, 76, 75, null,
    ],
    bassWave: 'sawtooth',
    bassVol: 0.062,
    bass: [
      40, 52, 40, 52, 40, 52, 40, 52,
      47, 59, 47, 59, 47, 59, 47, 59,
      48, 60, 48, 60, 48, 60, 48, 60,
      47, 59, 47, 59, 45, 47, 49, 51,
    ],
    drums: [
      'k', 'h', 's', 'h', 'k', 'h', 's', 'h',
      'k', 'h', 's', 'k', 's', 'h', 's', 'h',
      'k', 'h', 's', 'h', 'k', 'k', 's', 'h',
      'k', 's', 'k', 's', 'k', 'k', 's', 's',
    ],
    drumVol: 0.1,
  },

  boss_chronos: {
    bpm: 142,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sawtooth',
    leadVol: 0.065,
    lead: [
      69, null, 72, 69, 76, null, 75, null,
      74, 72, 71, 69, 68, null, 71, null,
      69, null, 76, 74, 77, null, 76, null,
      75, 76, 78, 79, 80, null, 76, null,
    ],
    bassWave: 'square',
    bassVol: 0.075,
    bass: [
      45, 45, null, 45, 52, 45, 44, 45,
      41, 41, null, 41, 48, 41, 40, 40,
      45, 45, null, 45, 53, 45, 52, 45,
      47, 47, 51, 51, 52, 52, 40, 40,
    ],
    drums: [
      'k', 't', 's', 't', 'k', 't', 's', 't',
      'k', 'k', 's', 't', 'k', 's', 's', 't',
      'k', 't', 's', 't', 'k', 'k', 's', 't',
      'k', 's', 'k', 's', 'k', 's', 's', 's',
    ],
    drumVol: 0.11,
  },

  boss_aurelio: {
    bpm: 152,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'square',
    leadVol: 0.075,
    lead: [
      74, null, 77, 81, 86, null, 84, 81,
      82, 81, 79, 77, 76, null, 72, 74,
      70, null, 74, 77, 81, null, 79, 77,
      76, 74, 73, 74, 76, 79, 81, null,
    ],
    bassWave: 'sawtooth',
    bassVol: 0.07,
    bass: [
      50, 50, 62, 50, 50, 50, 62, 50,
      46, 46, 58, 46, 48, 48, 60, 48,
      46, 46, 58, 46, 43, 43, 55, 43,
      45, 45, 57, 45, 49, 49, 57, 61,
    ],
    arpWave: 'triangle',
    arpVol: 0.055,
    arp: [
      62, 65, 69, 74, 77, 74, 69, 65,
      58, 62, 65, 70, 74, 70, 65, 62,
      60, 64, 67, 72, 76, 72, 67, 64,
      57, 61, 64, 69, 73, 69, 64, 61,
    ],
    drums: [
      'k', 'h', 's', 'h', 'k', 'k', 's', 'h',
      'k', 'h', 's', 'h', 'k', 's', 's', 'h',
      'k', 'h', 's', 'h', 'k', 'k', 's', 'h',
      'k', 's', 'k', 's', 'k', 's', 'k', 's',
    ],
    drumVol: 0.115,
  },

  boss_true: {
    bpm: 158,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadVol: 0.15,
    lead: [
      86, null, 81, 77, 74, 77, 81, 84,
      82, null, 79, 77, 76, null, 79, 81,
      86, 84, 81, 77, 74, 79, 81, 86,
      88, null, 86, 84, 81, null, null, null,
    ],
    bassWave: 'sawtooth',
    bassVol: 0.068,
    bass: [
      50, 50, 57, 62, 50, 50, 57, 62,
      46, 46, 53, 58, 48, 48, 55, 60,
      41, 41, 48, 53, 43, 43, 50, 55,
      45, 45, 52, 57, 45, 52, 57, 61,
    ],
    arpWave: 'square',
    arpVol: 0.036,
    arp: [
      74, 77, 81, 86, 81, 77, 74, 77,
      70, 74, 77, 82, 77, 74, 70, 74,
      72, 76, 79, 84, 79, 76, 72, 76,
      69, 73, 76, 81, 76, 73, 69, 73,
    ],
    drums: [
      'k', 'h', 's', 'k', 'k', 'h', 's', 'h',
      'k', 'k', 's', 'h', 'k', 's', 's', 's',
      'k', 'h', 's', 'k', 'k', 'h', 's', 'h',
      'k', 's', 'k', 's', 'k', 's', 's', 's',
    ],
    drumVol: 0.11,
  },

  ending_pacifist: {
    bpm: 84,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadVol: 0.15,
    lead: [
      74, null, 76, null, 78, null, 81, null,
      83, null, 81, null, 78, null, null, null,
      74, null, 76, null, 78, null, 83, null,
      81, null, null, null, 74, null, null, null,
    ],
    bassWave: 'sine',
    bassVol: 0.13,
    bass: [
      50, null, null, null, 57, null, null, null,
      47, null, null, null, 54, null, null, null,
      43, null, null, null, 50, null, null, null,
      45, null, null, null, 50, null, null, null,
    ],
    arpWave: 'sine',
    arpVol: 0.05,
    arp: [
      62, 66, 69, 74, 69, 66, 62, 66,
      59, 62, 66, 71, 66, 62, 59, 62,
      55, 59, 62, 67, 62, 59, 55, 59,
      57, 61, 64, 69, 62, 66, 69, 74,
    ],
  },

  ending_dark: {
    bpm: 64,
    stepsPerBeat: 2,
    length: 16,
    leadWave: 'sine',
    leadVol: 0.11,
    lead: [62, null, null, null, 61, null, null, null, 58, null, null, null, 57, null, null, null],
    bassWave: 'triangle',
    bassVol: 0.14,
    bass: [38, null, null, null, null, null, null, null, 37, null, null, null, 33, null, null, null],
  },

  // Galerías de Sal — echoing crystalline waltz in E minor
  salt: {
    bpm: 96,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sine',
    leadVol: 0.13,
    lead: [
      76, null, 79, null, 83, null, 81, 79,
      78, null, 74, null, 76, null, null, null,
      72, null, 76, null, 79, null, 78, 76,
      74, null, 71, null, 71, null, null, null,
    ],
    bassWave: 'triangle',
    bassVol: 0.11,
    bass: [
      40, null, null, null, 47, null, null, null,
      42, null, null, null, 47, null, null, null,
      48, null, null, null, 43, null, null, null,
      47, null, null, null, 40, null, null, null,
    ],
    arpWave: 'triangle',
    arpVol: 0.048,
    arp: [
      64, 67, 71, 76, 71, 67, 64, null,
      62, 66, 69, 74, 69, 66, 62, null,
      60, 64, 67, 72, 67, 64, 60, null,
      59, 63, 66, 71, 66, 63, 59, null,
    ],
  },

  // Senda de Espinas — tense wandering theme in G minor
  thorns: {
    bpm: 122,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'square',
    leadVol: 0.056,
    lead: [
      67, null, 70, 72, 74, null, 70, null,
      73, null, 70, 69, 67, null, null, null,
      63, null, 67, 69, 70, null, 67, null,
      66, null, 69, 72, 74, null, 67, null,
    ],
    bassWave: 'triangle',
    bassVol: 0.115,
    bass: [
      43, null, 50, null, 43, null, 50, null,
      41, null, 48, null, 41, null, 48, null,
      39, null, 46, null, 39, null, 46, null,
      42, null, 50, null, 43, null, 50, null,
    ],
    drums: [
      'k', null, 'h', null, null, null, 'h', null,
      'k', null, 'h', null, 's', null, 'h', null,
      'k', null, 'h', null, null, null, 'h', null,
      'k', null, 's', null, 'k', null, 'h', 'h',
    ],
    drumVol: 0.065,
  },

  // Cámara del Enigma — hypnotic glass-box puzzle motif
  puzzle: {
    bpm: 108,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadVol: 0.12,
    lead: [
      79, null, 76, null, 74, null, 79, null,
      81, null, 78, null, 74, null, null, null,
      76, null, 72, null, 71, null, 76, null,
      74, null, 71, null, 67, null, null, null,
    ],
    bassWave: 'sine',
    bassVol: 0.11,
    bass: [
      48, null, null, null, 43, null, null, null,
      45, null, null, null, 50, null, null, null,
      40, null, null, null, 47, null, null, null,
      43, null, null, null, 40, null, null, null,
    ],
    arpWave: 'sine',
    arpVol: 0.06,
    arp: [
      60, 64, 67, 72, 67, 64, 60, 64,
      62, 66, 69, 74, 69, 66, 62, 66,
      59, 64, 67, 71, 67, 64, 59, 64,
      55, 59, 62, 67, 62, 59, 55, 59,
    ],
  },

  // Secret Boss 1: UMBRA (rapid C minor hollow duel!)
  boss_umbra: {
    bpm: 156,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'square',
    leadVol: 0.068,
    lead: [
      72, 75, 79, null, 78, 75, 74, 72,
      71, null, 74, 77, 79, null, 75, 74,
      72, 75, 80, null, 79, 75, 74, 72,
      77, 75, 74, 72, 71, null, 67, null,
    ],
    bassWave: 'sawtooth',
    bassVol: 0.066,
    bass: [
      48, 48, 55, 48, 48, 48, 55, 48,
      47, 47, 55, 47, 43, 43, 50, 43,
      44, 44, 51, 44, 44, 44, 51, 44,
      41, 41, 48, 41, 43, 47, 50, 55,
    ],
    arpWave: 'triangle',
    arpVol: 0.045,
    arp: [
      60, 63, 67, 72, 67, 63, 60, 63,
      59, 62, 67, 71, 67, 62, 59, 62,
      60, 63, 68, 72, 68, 63, 60, 63,
      55, 59, 62, 67, 62, 59, 55, 59,
    ],
    drums: [
      'k', 'h', 's', 'k', 'k', 'h', 's', 'h',
      'k', 'h', 's', 'k', 'k', 's', 's', 'h',
      'k', 'h', 's', 'k', 'k', 'h', 's', 'h',
      'k', 's', 'k', 's', 'k', 's', 'k', 's',
    ],
    drumVol: 0.115,
  },

  // Secret Boss 2: VÉLORA (F# minor salt-cathedral duel)
  boss_velora: {
    bpm: 140,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadVol: 0.15,
    lead: [
      78, null, 81, 85, 86, 85, 81, null,
      80, null, 78, 76, 78, null, 73, null,
      74, null, 78, 81, 83, 81, 78, null,
      80, 78, 76, 73, 78, null, null, null,
    ],
    bassWave: 'sawtooth',
    bassVol: 0.06,
    bass: [
      42, 42, 49, 42, 42, 42, 49, 42,
      40, 40, 47, 40, 40, 40, 47, 40,
      38, 38, 45, 38, 38, 38, 45, 38,
      37, 37, 44, 37, 42, 49, 42, null,
    ],
    arpWave: 'sine',
    arpVol: 0.055,
    arp: [
      66, 69, 73, 78, 73, 69, 66, 69,
      64, 68, 71, 76, 71, 68, 64, 68,
      62, 66, 69, 74, 69, 66, 62, 66,
      61, 65, 68, 73, 68, 65, 61, 65,
    ],
    drums: [
      'k', null, 'h', 't', 's', null, 'h', 't',
      'k', 'k', 'h', null, 's', null, 't', 's',
      'k', null, 'h', 't', 's', null, 'h', 't',
      'k', 's', 'k', 's', 's', 'k', 's', 's',
    ],
    drumVol: 0.1,
  },

  // Aurelio Final Combo Symphony ("Sinfonía de Ceniza")
  boss_final_combo: {
    bpm: 164,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'square',
    leadVol: 0.072,
    lead: [
      86, 84, 81, 77, 81, 84, 86, null,
      88, 86, 84, 81, 79, null, 81, 84,
      89, 86, 82, 77, 82, 86, 89, null,
      88, 86, 84, 81, 85, null, 86, null,
    ],
    bassWave: 'sawtooth',
    bassVol: 0.07,
    bass: [
      50, 50, 62, 50, 50, 50, 62, 50,
      48, 48, 60, 48, 48, 48, 60, 48,
      46, 46, 58, 46, 43, 43, 55, 43,
      45, 45, 57, 45, 49, 49, 61, 50,
    ],
    arpWave: 'triangle',
    arpVol: 0.055,
    arp: [
      62, 69, 74, 77, 74, 69, 62, 69,
      60, 67, 72, 76, 72, 67, 60, 67,
      58, 65, 70, 74, 70, 65, 58, 65,
      57, 64, 69, 73, 69, 64, 57, 64,
    ],
    drums: [
      'k', 'h', 's', 'k', 'k', 'h', 's', 'k',
      'k', 'k', 's', 'h', 'k', 's', 's', 'h',
      'k', 'h', 's', 'k', 'k', 'h', 's', 'k',
      'k', 's', 'k', 's', 'k', 's', 's', 's',
    ],
    drumVol: 0.125,
  },

  // DLC: Ciudadela Dorada (noble waltz, ancient bright stone)
  dlc_citadel: {
    bpm: 122,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadVol: 0.068,
    lead: [
      74, null, 78, 81, 86, null, 81, null,
      79, null, 78, 76, 74, null, null, null,
      76, null, 79, 83, 88, null, 83, null,
      81, null, 79, 78, 76, null, null, null,
    ],
    bassWave: 'sine',
    bassVol: 0.065,
    bass: [
      50, null, 57, null, 54, null, 57, null,
      47, null, 55, null, 50, null, 57, null,
      48, null, 55, null, 52, null, 55, null,
      45, null, 52, null, 57, null, null, null,
    ],
    arpWave: 'square',
    arpVol: 0.025,
    arp: [
      62, 66, 69, 74, 69, 66, 62, 66,
      59, 62, 67, 71, 67, 62, 59, 62,
      60, 64, 67, 72, 67, 64, 60, 64,
      57, 61, 64, 69, 64, 61, 57, null,
    ],
    drums: [
      'k', null, 'h', null, 's', null, 'h', null,
      'k', null, 'h', null, 's', null, 'h', null,
      'k', null, 'h', null, 's', null, 'h', null,
      'k', null, 'h', 'h', 's', null, 'h', null,
    ],
    drumVol: 0.06,
  },

  // DLC: Invernadero de Seda (airy silk arpeggios, hauntingly gentle)
  dlc_grove: {
    bpm: 108,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sine',
    leadVol: 0.072,
    lead: [
      81, null, 84, null, 83, null, 79, null,
      76, null, null, 79, 81, null, null, null,
      84, null, 88, null, 86, null, 83, null,
      81, null, 79, 76, 74, null, null, null,
    ],
    bassWave: 'triangle',
    bassVol: 0.055,
    bass: [
      57, null, null, null, 55, null, null, null,
      52, null, null, null, 57, null, null, null,
      53, null, null, null, 55, null, null, null,
      52, null, null, null, 50, null, null, null,
    ],
    arpWave: 'triangle',
    arpVol: 0.042,
    arp: [
      69, 72, 76, 81, 76, 72, 69, 72,
      67, 71, 74, 79, 74, 71, 67, 71,
      65, 69, 72, 77, 72, 69, 65, 69,
      64, 67, 71, 76, 71, 67, 64, 67,
    ],
  },

  // DLC: Acueducto de Mármol (crystalline echoing drops & deep marble resonance)
  dlc_aqueduct: {
    bpm: 98,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadVol: 0.062,
    lead: [
      76, null, null, 79, 83, null, 79, null,
      74, null, null, 78, 81, null, null, null,
      72, null, null, 76, 79, null, 76, null,
      71, null, 74, null, 76, null, null, null,
    ],
    bassWave: 'sine',
    bassVol: 0.072,
    bass: [
      52, null, 52, null, 59, null, null, null,
      50, null, 50, null, 57, null, null, null,
      48, null, 48, null, 55, null, null, null,
      47, null, 52, null, 52, null, null, null,
    ],
    arpWave: 'sine',
    arpVol: 0.048,
    arp: [
      88, null, null, 83, null, null, 79, null,
      86, null, null, 81, null, null, 78, null,
      84, null, null, 79, null, null, 76, null,
      83, null, 78, null, 76, null, null, null,
    ],
  },

  // DLC Secret Bosses (fast agile needle duel!)
  dlc_boss_secret: {
    bpm: 158,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sawtooth',
    leadVol: 0.056,
    lead: [
      83, 86, 88, 86, 83, 79, 81, 83,
      84, 83, 81, 79, 78, null, 81, null,
      83, 86, 90, 88, 86, 83, 81, 79,
      84, 86, 88, 86, 83, null, 83, null,
    ],
    bassWave: 'square',
    bassVol: 0.06,
    bass: [
      47, 47, 59, 47, 47, 47, 59, 47,
      48, 48, 60, 48, 45, 45, 57, 45,
      47, 47, 59, 47, 43, 43, 55, 43,
      48, 48, 50, 50, 47, 47, 59, 47,
    ],
    arpWave: 'triangle',
    arpVol: 0.048,
    arp: [
      71, 74, 79, 83, 79, 74, 71, 74,
      72, 76, 81, 84, 81, 76, 72, 76,
      71, 74, 78, 83, 78, 74, 71, 74,
      72, 74, 78, 81, 71, 74, 78, 83,
    ],
    drums: [
      'k', 'h', 's', 'h', 'k', 'k', 's', 'h',
      'k', 'h', 's', 'h', 'k', 's', 'h', 's',
      'k', 'h', 's', 'h', 'k', 'k', 's', 'h',
      'k', 's', 'k', 's', 'k', 's', 's', 's',
    ],
    drumVol: 0.115,
  },

  // DLC Final Boss: El Heraldo del Silencio
  dlc_boss_final: {
    bpm: 168,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'square',
    leadVol: 0.074,
    lead: [
      88, 87, 83, 79, 83, 87, 88, null,
      90, 88, 86, 83, 81, null, 83, 86,
      91, 88, 84, 79, 84, 88, 91, null,
      90, 88, 87, 83, 86, null, 88, null,
    ],
    bassWave: 'sawtooth',
    bassVol: 0.072,
    bass: [
      52, 52, 64, 52, 52, 52, 64, 52,
      50, 50, 62, 50, 50, 50, 62, 50,
      48, 48, 60, 48, 45, 45, 57, 45,
      47, 47, 59, 47, 51, 51, 63, 52,
    ],
    arpWave: 'triangle',
    arpVol: 0.055,
    arp: [
      64, 71, 76, 79, 76, 71, 64, 71,
      62, 69, 74, 78, 74, 69, 62, 69,
      60, 67, 72, 76, 72, 67, 60, 67,
      59, 66, 71, 75, 71, 66, 59, 66,
    ],
    drums: [
      'k', 'h', 's', 'k', 'k', 'h', 's', 'k',
      'k', 'k', 's', 'h', 'k', 's', 's', 'h',
      'k', 'h', 's', 'k', 'k', 'h', 's', 'k',
      'k', 's', 'k', 's', 'k', 's', 's', 's',
    ],
    drumVol: 0.13,
  },

  // --- UNIQUE ENEMY & DLC BOSS THEMES (Undertale-style instrument palette, 100% original compositions) ---

  // Polilla Errante — E minor fluttery music-box waltz-bounce
  enemy_moth: {
    bpm: 126,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sine',
    leadInst: 'musicbox',
    leadVol: 0.11,
    lead: [
      76, null, 79, 83, 81, null, 79, 76,
      78, null, 74, null, 71, null, null, null,
      76, null, 79, 84, 83, null, 81, 79,
      78, 76, 74, null, 76, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'pizzicato',
    bassVol: 0.12,
    bass: [
      52, null, 59, null, 52, null, 59, null,
      50, null, 57, null, 47, null, 54, null,
      48, null, 55, null, 48, null, 55, null,
      50, null, 54, null, 52, null, 59, null,
    ],
    arpWave: 'triangle',
    arpInst: 'harp',
    arpVol: 0.055,
    arp: [
      64, 67, 71, 67, 64, 67, 71, 67,
      62, 66, 69, 66, 59, 62, 66, 62,
      60, 64, 67, 64, 60, 64, 67, 64,
      62, 66, 69, 66, 64, 67, 71, 67,
    ],
    drums: [
      'k', null, 'h', null, 's', null, 'h', null,
      'k', null, 'h', null, 's', null, 'h', 'h',
      'k', null, 'h', null, 's', null, 'h', null,
      'k', null, 'p', null, 's', 'h', 'h', null,
    ],
    drumVol: 0.07,
  },

  // Espectro de Tinta — C# minor sneaky gothic organ & strings
  enemy_ink_wraith: {
    bpm: 132,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'square',
    leadInst: 'organ',
    leadVol: 0.085,
    lead: [
      61, null, 64, 68, null, 67, 64, null,
      63, null, 60, null, 61, null, 64, 63,
      61, null, 68, 69, null, 68, 66, null,
      64, null, 63, 61, 60, null, 61, null,
    ],
    bassWave: 'triangle',
    bassInst: 'slapbass',
    bassVol: 0.12,
    bass: [
      49, null, 49, null, 45, null, 45, null,
      44, null, 47, null, 49, null, 52, null,
      49, null, 49, null, 42, null, 45, null,
      44, null, 44, 46, 48, null, 49, null,
    ],
    arpWave: 'square',
    arpInst: 'chiptune',
    arpVol: 0.036,
    arp: [
      73, null, 76, null, 73, null, 71, null,
      72, null, 68, null, 73, null, 76, 75,
      73, null, 78, null, 76, null, 73, null,
      72, null, 68, null, 69, 68, 64, null,
    ],
    counterInst: 'strings',
    counterVol: 0.042,
    counter: [
      56, null, null, null, 57, null, null, null,
      56, null, null, null, 56, null, null, null,
      56, null, null, null, 54, null, null, null,
      52, null, null, null, 51, null, 49, null,
    ],
    drums: [
      'k', null, 'h', 'h', 's', null, 'h', null,
      'k', 'h', null, 'h', 's', null, 'p', null,
      'k', null, 'h', 'h', 's', null, 'h', null,
      'k', 'k', 's', null, 'p', 'p', 's', null,
    ],
    drumVol: 0.085,
  },

  // Péndulo Roto — G minor syncopated clockwork bells & ticks
  enemy_pendulum: {
    bpm: 120,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sine',
    leadInst: 'bell',
    leadVol: 0.095,
    lead: [
      67, null, 70, null, 74, null, 73, null,
      70, null, 69, null, 66, null, 69, null,
      67, null, 74, null, 75, null, 74, null,
      72, null, 70, 69, 67, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'pizzicato',
    bassVol: 0.125,
    bass: [
      43, null, 50, null, 43, null, 50, null,
      46, null, 45, null, 42, null, 50, null,
      43, null, 48, null, 51, null, 50, null,
      48, null, 46, null, 45, null, 43, null,
    ],
    arpWave: 'triangle',
    arpInst: 'piano',
    arpVol: 0.048,
    arp: [
      55, 62, 58, 62, 55, 62, 58, 62,
      58, 62, 57, 62, 54, 62, 57, 62,
      55, 62, 60, 63, 63, 60, 62, 58,
      60, 58, 57, 54, 55, 58, 62, null,
    ],
    drums: [
      't', 'k', 't', null, 't', 's', 't', null,
      't', 'k', 't', 'h', 't', 's', 't', null,
      't', 'k', 't', null, 't', 's', 't', 'p',
      't', 'k', 't', 'k', 't', 's', 't', 't',
    ],
    drumVol: 0.08,
  },

  // Escarabajo de Sal — D minor bouncy jazzy slapbass & pizzicato
  enemy_salt_beetle: {
    bpm: 138,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadInst: 'pizzicato',
    leadVol: 0.13,
    lead: [
      62, 65, 69, null, 72, null, 69, 65,
      67, null, 65, 64, 62, null, 57, null,
      62, 65, 69, 72, 74, null, 72, 70,
      69, null, 67, 65, 64, 62, 64, null,
    ],
    bassWave: 'triangle',
    bassInst: 'slapbass',
    bassVol: 0.135,
    bass: [
      50, null, 45, 50, null, 50, 48, 45,
      46, null, 46, 53, 45, null, 52, null,
      50, null, 45, 50, 53, null, 52, 50,
      48, null, 46, null, 45, null, 49, null,
    ],
    arpWave: 'square',
    arpInst: 'chiptune',
    arpVol: 0.036,
    arp: [
      74, null, null, 77, null, 76, null, 74,
      70, null, null, 74, null, 72, null, 69,
      74, null, 77, null, 81, null, 79, null,
      77, null, 76, null, 73, null, 76, null,
    ],
    drums: [
      'k', null, 'h', 'p', 's', null, 'h', 'k',
      'k', null, 'h', null, 's', 'p', 'h', null,
      'k', null, 'h', 'p', 's', null, 'h', 'k',
      'k', 'p', 's', null, 's', 'k', 's', 'h',
    ],
    drumVol: 0.095,
  },

  // Acechador de Espinas — F minor gritty rock guitar ambush
  enemy_thorn_stalker: {
    bpm: 144,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sawtooth',
    leadInst: 'guitar',
    leadVol: 0.09,
    lead: [
      65, null, 65, 68, 70, null, 68, 65,
      63, null, 65, 68, 67, null, null, null,
      65, null, 72, 71, 72, null, 68, 65,
      63, 65, 67, 68, 67, 65, 64, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'slapbass',
    bassVol: 0.125,
    bass: [
      41, 41, 48, 41, 44, 44, 48, 44,
      39, 39, 46, 39, 43, 43, 48, 43,
      41, 41, 48, 41, 44, 44, 51, 44,
      39, 39, 41, 41, 43, null, 40, null,
    ],
    counterInst: 'strings',
    counterVol: 0.042,
    counter: [
      53, null, null, null, 56, null, null, null,
      51, null, null, null, 55, null, null, null,
      53, null, null, null, 60, null, null, null,
      55, null, 56, null, 55, null, 52, null,
    ],
    drums: [
      'k', 'h', 'k', 'h', 's', 'h', 'k', 'h',
      'k', 'h', 'p', 'h', 's', 'h', 'k', 's',
      'k', 'h', 'k', 'h', 's', 'h', 'k', 'h',
      'k', 'k', 's', 'p', 's', 'k', 's', 's',
    ],
    drumVol: 0.11,
  },

  // Ánima de Campana — B minor crystalline flute, bells & harp
  enemy_bell_wisp: {
    bpm: 114,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sine',
    leadInst: 'flute',
    leadVol: 0.115,
    lead: [
      71, null, 74, null, 78, null, 76, 74,
      73, null, null, 71, 69, null, null, null,
      71, null, 74, 78, 81, null, 79, 78,
      76, null, 74, 73, 71, null, null, null,
    ],
    bassWave: 'sine',
    bassInst: 'harp',
    bassVol: 0.11,
    bass: [
      47, null, 54, null, 47, null, 54, null,
      45, null, 52, null, 42, null, 49, null,
      43, null, 50, null, 43, null, 50, null,
      45, null, 49, null, 47, null, 54, null,
    ],
    arpWave: 'sine',
    arpInst: 'bell',
    arpVol: 0.042,
    arp: [
      78, null, null, 83, null, null, 78, null,
      76, null, null, 81, null, null, 76, null,
      79, null, null, 83, null, null, 79, null,
      78, null, 76, null, 74, null, 71, null,
    ],
    drums: [
      't', null, null, null, 'h', null, null, null,
      't', null, null, null, 'h', null, 'p', null,
      't', null, null, null, 'h', null, null, null,
      't', null, 'h', null, 't', null, 'h', null,
    ],
    drumVol: 0.055,
  },

  // --- DLC REGULAR ENEMIES ---

  // Guardia de Mármol — A minor regal brass & organ march
  enemy_marble_guard: {
    bpm: 128,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sawtooth',
    leadInst: 'brass',
    leadVol: 0.095,
    lead: [
      69, null, 69, 72, 76, null, 74, null,
      72, null, 71, null, 69, null, null, null,
      65, null, 69, 72, 74, null, 72, null,
      71, null, 68, null, 69, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'slapbass',
    bassVol: 0.125,
    bass: [
      45, null, 52, null, 45, null, 52, null,
      43, null, 50, null, 45, null, 52, null,
      41, null, 48, null, 41, null, 48, null,
      40, null, 47, null, 45, null, 52, null,
    ],
    counterInst: 'organ',
    counterVol: 0.042,
    counter: [
      60, null, null, null, 64, null, null, null,
      59, null, null, null, 60, null, null, null,
      57, null, null, null, 62, null, null, null,
      59, null, 56, null, 57, null, null, null,
    ],
    drums: [
      'k', null, 'h', null, 's', null, 'h', 'k',
      'k', null, 'p', null, 's', null, 'h', null,
      'k', null, 'h', null, 's', null, 'h', 'k',
      'k', 'k', 's', null, 'p', 'p', 's', null,
    ],
    drumVol: 0.095,
  },

  // Polilla Alba — F# minor luminous flute, piano & harp
  enemy_dawn_moth: {
    bpm: 136,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sine',
    leadInst: 'flute',
    leadVol: 0.115,
    lead: [
      78, null, 81, 83, 85, null, 81, null,
      80, null, 78, 76, 78, null, 73, null,
      74, null, 78, 81, 83, null, 81, 78,
      80, null, 76, 73, 78, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'piano',
    bassVol: 0.115,
    bass: [
      42, null, 49, null, 42, null, 49, null,
      40, null, 47, null, 42, null, 49, null,
      38, null, 45, null, 38, null, 45, null,
      40, null, 44, null, 42, null, 49, null,
    ],
    arpWave: 'triangle',
    arpInst: 'harp',
    arpVol: 0.052,
    arp: [
      66, 69, 73, 69, 66, 69, 73, 69,
      64, 68, 71, 68, 66, 69, 73, 69,
      62, 66, 69, 66, 62, 66, 69, 66,
      64, 68, 71, 68, 66, 69, 73, 78,
    ],
    drums: [
      'k', null, 'h', null, 's', null, 'h', null,
      'k', null, 'h', 'h', 's', null, 'h', null,
      'k', null, 'h', null, 's', null, 'h', null,
      'k', 'h', 'p', null, 's', null, 'h', 'h',
    ],
    drumVol: 0.072,
  },

  // Tejido Errante — D# minor ethereal swaying harp & strings
  enemy_silk_drifter: {
    bpm: 118,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadInst: 'harp',
    leadVol: 0.12,
    lead: [
      75, null, 78, null, 82, null, 80, null,
      78, null, 77, null, 75, null, 70, null,
      71, null, 75, null, 78, null, 77, null,
      75, null, 73, null, 75, null, null, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'strings',
    bassVol: 0.075,
    bass: [
      51, null, null, null, 58, null, null, null,
      49, null, null, null, 56, null, null, null,
      47, null, null, null, 54, null, null, null,
      49, null, null, null, 51, null, null, null,
    ],
    arpWave: 'sine',
    arpInst: 'musicbox',
    arpVol: 0.048,
    arp: [
      82, null, 80, null, 78, null, 75, null,
      77, null, 75, null, 73, null, 70, null,
      78, null, 75, null, 71, null, 75, null,
      77, null, 73, null, 75, null, 82, null,
    ],
    drums: [
      null, null, 'h', null, 'p', null, 'h', null,
      null, null, 'h', null, 's', null, 'h', null,
      null, null, 'h', null, 'p', null, 'h', null,
      'k', null, 'h', null, 's', null, 'h', null,
    ],
    drumVol: 0.055,
  },

  // Eco de Acueducto — C minor echoing piano, flute & distant bells
  enemy_aqueduct_echo: {
    bpm: 122,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadInst: 'piano',
    leadVol: 0.125,
    lead: [
      72, null, 75, null, 79, null, 77, 75,
      74, null, 72, null, 70, null, 67, null,
      68, null, 72, 75, 77, null, 75, null,
      74, null, 70, 72, 74, null, 79, null,
    ],
    bassWave: 'triangle',
    bassInst: 'pizzicato',
    bassVol: 0.12,
    bass: [
      48, null, 55, null, 48, null, 55, null,
      46, null, 53, null, 43, null, 50, null,
      44, null, 51, null, 44, null, 51, null,
      46, null, 50, null, 43, null, 55, null,
    ],
    arpWave: 'sine',
    arpInst: 'bell',
    arpVol: 0.036,
    arp: [
      84, null, null, null, 79, null, null, null,
      82, null, null, null, 74, null, null, null,
      80, null, null, null, 75, null, null, null,
      79, null, null, 74, 72, null, null, null,
    ],
    counterInst: 'flute',
    counterVol: 0.055,
    counter: [
      60, null, null, 63, null, null, 62, null,
      58, null, null, null, 55, null, null, null,
      56, null, null, 60, null, null, 62, null,
      58, null, 55, null, 55, null, 60, null,
    ],
    drums: [
      'k', null, 't', null, 's', null, 'h', null,
      'k', null, 't', 'h', 's', null, 't', null,
      'k', null, 't', null, 's', null, 'h', null,
      'k', 'p', 's', null, 't', 'k', 's', null,
    ],
    drumVol: 0.075,
  },

  // Caballero Cenizo — E minor gallant rock guitar & brass duel
  enemy_ash_knight: {
    bpm: 150,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sawtooth',
    leadInst: 'guitar',
    leadVol: 0.095,
    lead: [
      76, null, 74, 71, 72, null, 71, 69,
      67, null, 71, 74, 76, null, null, null,
      79, null, 78, 76, 74, null, 76, 78,
      79, null, 76, 74, 71, null, 74, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'slapbass',
    bassVol: 0.13,
    bass: [
      40, 40, 47, 40, 48, 48, 52, 48,
      43, 43, 50, 43, 47, 47, 52, 47,
      40, 40, 47, 40, 50, 50, 54, 50,
      48, 48, 50, 50, 47, null, 45, null,
    ],
    counterInst: 'brass',
    counterVol: 0.052,
    counter: [
      64, null, null, null, 60, null, null, null,
      59, null, null, null, 64, null, null, null,
      67, null, null, null, 62, null, null, null,
      64, null, 62, null, 59, null, 62, null,
    ],
    drums: [
      'k', 'h', 'k', 'h', 's', 'h', 'k', 'h',
      'k', 'h', 'k', 'p', 's', 'h', 'p', 's',
      'k', 'h', 'k', 'h', 's', 'h', 'k', 'h',
      'k', 'k', 's', 'p', 's', 'k', 's', 's',
    ],
    drumVol: 0.115,
  },

  // --- DLC BOSSES (4 completely distinct dramatic themes) ---

  // Céfiro (Secret Boss) — F# minor blazing wind-blade guitar & flute duel
  boss_cefiro: {
    bpm: 162,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sawtooth',
    leadInst: 'guitar',
    leadVol: 0.098,
    lead: [
      78, 81, 80, 78, 76, null, 73, 76,
      78, null, 81, 85, 83, null, 80, null,
      81, 83, 85, 88, 86, null, 85, 81,
      80, 78, 76, 73, 78, null, 81, 80,
    ],
    bassWave: 'triangle',
    bassInst: 'slapbass',
    bassVol: 0.135,
    bass: [
      42, 42, 49, 42, 40, 40, 47, 40,
      38, 38, 45, 38, 40, 40, 47, 40,
      42, 42, 49, 42, 45, 45, 52, 45,
      40, 40, 44, 44, 42, 49, 42, null,
    ],
    arpWave: 'sine',
    arpInst: 'flute',
    arpVol: 0.055,
    arp: [
      73, 78, 81, 78, 76, 73, 71, 73,
      74, 78, 81, 78, 76, 80, 83, 80,
      73, 78, 81, 85, 81, 78, 76, 73,
      76, 80, 83, 80, 78, 73, 78, null,
    ],
    drums: [
      'k', 'h', 's', 'h', 'k', 'k', 's', 'h',
      'k', 'h', 's', 'p', 'k', 'h', 's', 's',
      'k', 'h', 's', 'h', 'k', 'k', 's', 'p',
      'k', 's', 'k', 's', 'p', 'p', 's', 's',
    ],
    drumVol: 0.12,
  },

  // Níobe (Secret Boss) — G# minor tragic soaring piano, strings & harp
  boss_niobe: {
    bpm: 134,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadInst: 'piano',
    leadVol: 0.135,
    lead: [
      80, null, 79, 80, 83, null, 82, 80,
      78, null, 75, null, 76, null, null, null,
      80, null, 83, 85, 87, null, 85, 83,
      82, null, 80, 78, 80, null, null, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'strings',
    bassVol: 0.088,
    bass: [
      44, null, 51, null, 44, null, 51, null,
      42, null, 49, null, 40, null, 47, null,
      44, null, 51, null, 49, null, 56, null,
      47, null, 46, null, 44, null, 51, null,
    ],
    arpWave: 'triangle',
    arpInst: 'harp',
    arpVol: 0.056,
    arp: [
      68, 71, 75, 71, 68, 71, 75, 71,
      66, 69, 73, 69, 64, 68, 71, 68,
      68, 71, 75, 78, 73, 76, 80, 76,
      71, 75, 78, 75, 68, 71, 75, 80,
    ],
    counterInst: 'flute',
    counterVol: 0.052,
    counter: [
      68, null, null, null, 71, null, null, null,
      69, null, null, null, 68, null, null, null,
      71, null, null, null, 73, null, null, null,
      75, null, 73, null, 71, null, 68, null,
    ],
    drums: [
      'k', null, 'h', null, 's', null, 'h', null,
      'k', null, 'p', null, 's', null, 'h', 'h',
      'k', null, 'h', 'k', 's', null, 'p', null,
      'k', 'k', 's', 'h', 's', 'p', 's', null,
    ],
    drumVol: 0.095,
  },

  // Sombra Primordial (Secret Final Boss) — C minor abyssal cathedral organ, guitar & bells
  boss_primordial: {
    bpm: 148,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'square',
    leadInst: 'organ',
    leadVol: 0.092,
    lead: [
      72, null, 75, 74, 72, null, 67, null,
      68, null, 72, 70, 67, null, 66, null,
      67, null, 72, 75, 79, null, 78, 75,
      74, null, 72, 70, 71, null, 72, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'guitar',
    bassVol: 0.085,
    bass: [
      36, 36, 43, 36, 36, 36, 43, 36,
      32, 32, 39, 32, 31, 31, 38, 31,
      36, 36, 43, 36, 39, 39, 46, 39,
      34, 34, 36, 36, 35, 35, 36, null,
    ],
    arpWave: 'sine',
    arpInst: 'bell',
    arpVol: 0.045,
    arp: [
      84, null, 79, null, 87, null, 79, null,
      80, null, 75, null, 79, null, 74, null,
      84, null, 79, null, 87, null, 86, null,
      82, null, 79, null, 83, null, 84, null,
    ],
    drums: [
      'k', 'k', 's', 'h', 'k', 'h', 's', 'p',
      'k', 'k', 's', 'h', 'k', 'p', 's', 's',
      'k', 'k', 's', 'h', 'k', 'h', 's', 'p',
      'k', 's', 'k', 's', 'p', 's', 's', 's',
    ],
    drumVol: 0.125,
  },

  // Heraldo del Silencio (DLC Final Boss) — D minor royal organ, brass, piano & strings
  boss_heraldo: {
    bpm: 158,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sawtooth',
    leadInst: 'brass',
    leadVol: 0.105,
    lead: [
      74, null, 77, 81, 80, null, 77, 74,
      76, null, 72, 76, 81, null, 79, null,
      82, null, 81, 79, 77, null, 74, 77,
      79, null, 77, 76, 73, null, 74, null,
    ],
    bassWave: 'square',
    bassInst: 'organ',
    bassVol: 0.088,
    bass: [
      38, 38, 45, 38, 38, 38, 45, 38,
      36, 36, 43, 36, 34, 34, 41, 34,
      34, 34, 41, 34, 38, 38, 45, 38,
      36, 36, 34, 34, 33, 33, 38, null,
    ],
    arpWave: 'triangle',
    arpInst: 'piano',
    arpVol: 0.056,
    arp: [
      62, 65, 69, 74, 69, 65, 62, 69,
      60, 64, 67, 72, 67, 64, 60, 67,
      58, 62, 65, 70, 65, 62, 58, 65,
      57, 61, 64, 69, 73, 69, 64, 61,
    ],
    counterInst: 'strings',
    counterVol: 0.05,
    counter: [
      57, null, null, null, 62, null, null, null,
      60, null, null, null, 58, null, null, null,
      58, null, null, null, 62, null, null, null,
      60, null, 58, null, 57, null, 62, null,
    ],
    drums: [
      'k', 'h', 's', 'k', 'k', 'h', 's', 'p',
      'k', 'h', 's', 'k', 'p', 'h', 's', 's',
      'k', 'k', 's', 'h', 'k', 'h', 's', 'p',
      'k', 's', 'k', 's', 'p', 'p', 's', 's',
    ],
    drumVol: 0.13,
  },

  // === DLC II · EL ARCHIVO DE LAS SOMBRAS ===

  // Catacumbas de Tinta — C minor pizzicato echoes, organ drones & celesta drops
  dlc2_catacombs: {
    bpm: 106,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadInst: 'pizzicato',
    leadVol: 0.115,
    lead: [
      60, null, 63, null, 67, null, 66, null,
      63, null, 62, null, 60, null, null, null,
      58, null, 62, null, 65, null, 63, null,
      62, null, 59, null, 60, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'organ',
    bassVol: 0.085,
    bass: [
      36, null, null, null, 43, null, null, null,
      36, null, null, null, 43, null, null, null,
      34, null, null, null, 41, null, null, null,
      31, null, null, null, 36, null, null, null,
    ],
    arpWave: 'sine',
    arpInst: 'bell',
    arpVol: 0.042,
    arp: [
      72, null, null, 75, null, null, 79, null,
      72, null, null, 74, null, null, 75, null,
      70, null, null, 74, null, null, 77, null,
      71, null, null, 74, 72, null, null, null,
    ],
    drums: [
      null, null, null, 'p', null, null, 'h', null,
      null, null, null, 'p', null, null, 'h', null,
      null, null, null, 'p', null, null, 'h', null,
      null, null, 'p', null, 'h', null, null, null,
    ],
    drumVol: 0.055,
  },

  // Observatorio Roto — F# minor starry musicbox, harp, strings & flute
  dlc2_observatory: {
    bpm: 96,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sine',
    leadInst: 'musicbox',
    leadVol: 0.12,
    lead: [
      78, null, 81, null, 85, null, 83, 81,
      79, null, 78, null, 74, null, null, null,
      76, null, 79, null, 83, null, 81, 79,
      78, null, 76, null, 73, null, null, null,
    ],
    bassWave: 'sine',
    bassInst: 'strings',
    bassVol: 0.095,
    bass: [
      42, null, null, null, 49, null, null, null,
      43, null, null, null, 50, null, null, null,
      40, null, null, null, 47, null, null, null,
      37, null, null, null, 44, null, null, null,
    ],
    arpWave: 'triangle',
    arpInst: 'harp',
    arpVol: 0.055,
    arp: [
      54, 57, 61, 66, 61, 57, 54, null,
      55, 59, 62, 67, 62, 59, 55, null,
      52, 55, 59, 64, 59, 55, 52, null,
      49, 53, 56, 61, 56, 53, 49, null,
    ],
    counterInst: 'flute',
    counterVol: 0.052,
    counter: [
      66, null, null, null, 69, null, null, null,
      67, null, null, null, 66, null, null, null,
      64, null, null, null, 67, null, null, null,
      66, null, 64, null, 61, null, null, null,
    ],
  },

  // Biblioteca del Vacío — E minor piano nocturne, strings & distant organ
  dlc2_library: {
    bpm: 114,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadInst: 'piano',
    leadVol: 0.125,
    lead: [
      64, null, 67, 71, 74, null, 71, 67,
      69, null, 66, 69, 72, null, 71, null,
      67, null, 71, 74, 76, null, 74, 72,
      71, null, 69, 67, 66, null, 64, null,
    ],
    bassWave: 'triangle',
    bassInst: 'strings',
    bassVol: 0.1,
    bass: [
      40, null, null, 47, 40, null, null, 47,
      38, null, null, 45, 38, null, null, 45,
      36, null, null, 43, 36, null, null, 43,
      35, null, null, 42, 35, null, 39, null,
    ],
    arpWave: 'sine',
    arpInst: 'musicbox',
    arpVol: 0.046,
    arp: [
      76, null, 71, null, 79, null, 71, null,
      74, null, 69, null, 78, null, 69, null,
      72, null, 67, null, 76, null, 67, null,
      71, null, 66, null, 75, null, 71, null,
    ],
    counterInst: 'organ',
    counterVol: 0.042,
    counter: [
      52, null, null, null, 55, null, null, null,
      54, null, null, null, 57, null, null, null,
      55, null, null, null, 60, null, null, null,
      59, null, null, null, 54, null, 52, null,
    ],
    drums: [
      'k', null, null, 'h', null, null, 'h', null,
      'k', null, null, 'h', null, null, 's', null,
      'k', null, null, 'h', null, null, 'h', null,
      'k', null, 'p', null, 's', null, 'h', null,
    ],
    drumVol: 0.055,
  },

  // Sabueso de Tinta — G minor prowling guitar & slapbass
  enemy_ink_hound: {
    bpm: 152,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sawtooth',
    leadInst: 'guitar',
    leadVol: 0.1,
    lead: [
      67, 67, null, 70, 74, null, 73, 70,
      67, null, 65, 67, 70, null, null, null,
      63, 63, null, 67, 70, null, 69, 67,
      65, null, 62, 65, 67, null, 66, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'slapbass',
    bassVol: 0.1,
    bass: [
      43, null, 43, 46, 50, null, 43, 46,
      43, null, 41, 43, 46, null, 41, null,
      39, null, 39, 43, 46, null, 39, 43,
      38, null, 41, 42, 43, null, 38, null,
    ],
    arpWave: 'triangle',
    arpInst: 'pizzicato',
    arpVol: 0.052,
    arp: [
      55, null, 58, 62, null, 58, 55, null,
      55, null, 58, 62, null, 61, 58, null,
      51, null, 55, 58, null, 55, 51, null,
      50, null, 54, 57, null, 57, 54, null,
    ],
    drums: [
      'k', null, 'h', 'k', 's', null, 'h', 'p',
      'k', 'k', 'h', null, 's', null, 'h', 't',
      'k', null, 'h', 'k', 's', null, 'h', 'p',
      'k', 's', 'k', 's', 'p', 't', 's', 'h',
    ],
    drumVol: 0.11,
  },

  // Folio Errante — D minor fluttering flute & harp
  enemy_page_wisp: {
    bpm: 134,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sine',
    leadInst: 'flute',
    leadVol: 0.115,
    lead: [
      74, 77, 81, null, 79, 77, 76, null,
      74, 72, 74, 76, 77, null, null, null,
      79, 81, 82, null, 81, 79, 77, null,
      76, 74, 73, 76, 74, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'pizzicato',
    bassVol: 0.095,
    bass: [
      50, null, 57, null, 50, null, 57, null,
      48, null, 55, null, 48, null, 55, null,
      46, null, 53, null, 46, null, 53, null,
      45, null, 52, null, 45, null, 50, null,
    ],
    arpWave: 'triangle',
    arpInst: 'harp',
    arpVol: 0.056,
    arp: [
      62, 65, 69, 74, 69, 65, 62, 65,
      60, 64, 67, 72, 67, 64, 60, 64,
      58, 62, 65, 70, 65, 62, 58, 62,
      57, 61, 64, 69, 64, 61, 57, 61,
    ],
    counterInst: 'musicbox',
    counterVol: 0.045,
    counter: [
      86, null, null, 81, null, null, 84, null,
      81, null, null, 79, null, null, 81, null,
      82, null, null, 79, null, null, 77, null,
      76, null, 73, null, 74, null, null, null,
    ],
    drums: [
      null, null, 'h', null, 't', null, 'h', null,
      null, null, 'h', null, 't', null, 'h', 'h',
      null, null, 'h', null, 't', null, 'h', null,
      'p', null, 'h', null, 't', 'h', 'h', null,
    ],
    drumVol: 0.075,
  },

  // Reflejo Partido — B minor glassy bell, piano & chiptune mirror echo
  enemy_mirror_shade: {
    bpm: 144,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sine',
    leadInst: 'bell',
    leadVol: 0.11,
    lead: [
      71, null, 74, 78, 79, null, 78, 74,
      73, null, 71, 69, 71, null, null, null,
      76, null, 78, 81, 83, null, 81, 78,
      79, null, 78, 76, 73, null, 74, null,
    ],
    bassWave: 'sine',
    bassInst: 'strings',
    bassVol: 0.095,
    bass: [
      35, null, 42, null, 35, null, 42, null,
      37, null, 44, null, 37, null, 44, null,
      40, null, 47, null, 40, null, 47, null,
      42, null, 37, null, 35, null, 42, null,
    ],
    arpWave: 'triangle',
    arpInst: 'piano',
    arpVol: 0.056,
    arp: [
      59, 62, 66, 71, 66, 62, 59, 66,
      61, 64, 68, 73, 68, 64, 61, 68,
      64, 67, 71, 76, 71, 67, 64, 71,
      66, 70, 73, 78, 73, 70, 66, 73,
    ],
    counterInst: 'chiptune',
    counterVol: 0.04,
    counter: [
      null, 71, null, 74, null, 79, null, 78,
      null, 73, null, 71, null, 69, null, 71,
      null, 76, null, 78, null, 83, null, 81,
      null, 79, null, 78, null, 73, null, 71,
    ],
    drums: [
      'k', null, 'h', 't', 's', null, 'h', null,
      'k', null, 'h', 'p', 's', null, 'h', 't',
      'k', null, 'h', 't', 's', null, 'h', null,
      'k', 'p', 's', 'h', 'p', 's', 't', 'h',
    ],
    drumVol: 0.095,
  },

  // Pluma de Ébano — C# minor disciplined brass, organ & pizzicato march
  enemy_quill_knight: {
    bpm: 148,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sawtooth',
    leadInst: 'brass',
    leadVol: 0.1,
    lead: [
      61, null, 64, 68, 73, null, 71, 68,
      69, null, 68, 64, 66, null, null, null,
      68, null, 71, 73, 76, null, 75, 73,
      71, null, 69, 68, 64, null, 61, null,
    ],
    bassWave: 'square',
    bassInst: 'organ',
    bassVol: 0.09,
    bass: [
      37, 37, 44, 37, 37, 37, 44, 37,
      33, 33, 40, 33, 35, 35, 42, 35,
      32, 32, 39, 32, 37, 37, 44, 37,
      35, 35, 33, 33, 32, 32, 37, null,
    ],
    arpWave: 'triangle',
    arpInst: 'pizzicato',
    arpVol: 0.052,
    arp: [
      61, 64, 68, 64, 61, 64, 68, 64,
      57, 61, 64, 61, 59, 63, 66, 63,
      56, 59, 63, 59, 61, 64, 68, 64,
      59, 63, 66, 63, 60, 64, 68, 64,
    ],
    drums: [
      'k', 'h', 's', 'h', 'k', 'k', 's', 'p',
      'k', 'h', 's', 'h', 'k', 'p', 's', 's',
      'k', 'h', 's', 'h', 'k', 'k', 's', 'p',
      'k', 's', 'k', 's', 'p', 'p', 's', 's',
    ],
    drumVol: 0.115,
  },

  // Vélox (DLC II Secret Boss) — A minor 174 BPM chiptune, guitar & slapbass storm
  boss_velox: {
    bpm: 174,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'square',
    leadInst: 'chiptune',
    leadVol: 0.095,
    lead: [
      69, 72, 76, 81, 80, 76, 72, 76,
      79, 76, 74, 72, 71, 74, 76, null,
      81, 83, 84, 81, 79, 76, 74, 76,
      77, 76, 74, 72, 71, 68, 69, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'slapbass',
    bassVol: 0.1,
    bass: [
      45, 45, 52, 45, 45, 52, 45, 52,
      43, 43, 50, 43, 41, 41, 48, 41,
      41, 41, 48, 41, 45, 45, 52, 45,
      38, 38, 40, 40, 44, 40, 45, null,
    ],
    arpWave: 'sine',
    arpInst: 'bell',
    arpVol: 0.044,
    arp: [
      81, null, 76, null, 84, null, 76, null,
      79, null, 74, null, 81, null, 72, null,
      81, null, 77, null, 84, null, 76, null,
      77, null, 74, null, 76, null, 81, null,
    ],
    counterInst: 'guitar',
    counterVol: 0.056,
    counter: [
      57, null, 60, null, 64, null, 60, null,
      55, null, 59, null, 62, null, 57, null,
      53, null, 57, null, 60, null, 55, null,
      50, null, 52, null, 56, null, 57, null,
    ],
    drums: [
      'k', 'h', 's', 'k', 'k', 'h', 's', 'p',
      'k', 'k', 's', 'h', 'k', 'p', 's', 's',
      'k', 'h', 's', 'k', 'k', 'h', 's', 'p',
      'k', 's', 'k', 's', 'p', 'p', 's', 's',
    ],
    drumVol: 0.13,
  },

  // Astrea (DLC II Secret Boss) — F minor celestial harp, musicbox, strings & flute
  boss_astrea: {
    bpm: 146,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'sine',
    leadInst: 'musicbox',
    leadVol: 0.12,
    lead: [
      77, null, 80, 84, 83, null, 80, 77,
      75, null, 77, 80, 82, null, 80, null,
      84, null, 85, 84, 82, null, 80, 77,
      79, null, 77, 75, 76, null, 77, null,
    ],
    bassWave: 'sine',
    bassInst: 'strings',
    bassVol: 0.1,
    bass: [
      41, null, 48, 41, 41, null, 48, 41,
      39, null, 46, 39, 39, null, 46, 39,
      37, null, 44, 37, 36, null, 43, 36,
      34, null, 41, 34, 36, null, 41, null,
    ],
    arpWave: 'triangle',
    arpInst: 'harp',
    arpVol: 0.06,
    arp: [
      65, 68, 72, 77, 72, 68, 65, 72,
      63, 67, 70, 75, 70, 67, 63, 70,
      61, 65, 68, 73, 68, 65, 60, 67,
      61, 65, 70, 73, 64, 67, 72, 76,
    ],
    counterInst: 'flute',
    counterVol: 0.055,
    counter: [
      65, null, null, null, 72, null, null, null,
      70, null, null, null, 68, null, null, null,
      73, null, null, null, 72, null, null, null,
      70, null, 68, null, 67, null, 65, null,
    ],
    drums: [
      'k', null, 'h', 't', 's', null, 'h', 'p',
      'k', null, 'h', 't', 's', 'p', 'h', null,
      'k', 'k', 'h', 't', 's', null, 'h', 'p',
      'k', 't', 's', 't', 'p', 'p', 's', 'h',
    ],
    drumVol: 0.11,
  },

  // Archivista Nulo (DLC II Final Boss) — E minor tragic grand piano, organ, brass & strings
  boss_archivista: {
    bpm: 162,
    stepsPerBeat: 2,
    length: 32,
    leadWave: 'triangle',
    leadInst: 'piano',
    leadVol: 0.125,
    lead: [
      76, null, 79, 83, 82, null, 79, 76,
      78, null, 74, 78, 83, null, 81, null,
      84, null, 83, 81, 79, null, 76, 79,
      81, null, 79, 78, 75, null, 76, null,
    ],
    bassWave: 'square',
    bassInst: 'organ',
    bassVol: 0.09,
    bass: [
      40, 40, 47, 40, 40, 40, 47, 40,
      38, 38, 45, 38, 36, 36, 43, 36,
      36, 36, 43, 36, 40, 40, 47, 40,
      38, 38, 36, 36, 35, 35, 40, null,
    ],
    arpWave: 'sine',
    arpInst: 'strings',
    arpVol: 0.056,
    arp: [
      64, 67, 71, 76, 71, 67, 64, 71,
      62, 66, 69, 74, 69, 66, 62, 69,
      60, 64, 67, 72, 67, 64, 60, 67,
      59, 63, 66, 71, 75, 71, 66, 63,
    ],
    counterInst: 'brass',
    counterVol: 0.052,
    counter: [
      59, null, null, null, 64, null, null, null,
      62, null, null, null, 60, null, null, null,
      60, null, null, null, 64, null, null, null,
      62, null, 60, null, 59, null, 64, null,
    ],
    drums: [
      'k', 'h', 's', 'k', 'k', 'h', 's', 'p',
      'k', 'h', 's', 'k', 'p', 'h', 's', 's',
      'k', 'k', 's', 'h', 'k', 'h', 's', 'p',
      'k', 's', 'k', 's', 'p', 'p', 's', 's',
    ],
    drumVol: 0.132,
  },
};

const VOICE_PROFILES: Record<VoiceId, { freq: number; wave: OscillatorType; spread: number; vol: number }> = {
  narrator: { freq: 240, wave: 'square', spread: 24, vol: 0.045 },
  lira: { freq: 520, wave: 'triangle', spread: 70, vol: 0.06 },
  scribe: { freq: 190, wave: 'triangle', spread: 22, vol: 0.065 },
  tilo: { freq: 290, wave: 'square', spread: 60, vol: 0.05 },
  nube: { freq: 680, wave: 'sine', spread: 90, vol: 0.06 },
  bruma: { freq: 560, wave: 'triangle', spread: 65, vol: 0.055 },
  soren: { freq: 175, wave: 'sawtooth', spread: 30, vol: 0.05 },
  olivia: { freq: 490, wave: 'sine', spread: 50, vol: 0.058 },
  sereno: { freq: 230, wave: 'triangle', spread: 26, vol: 0.055 },
  campana: { freq: 860, wave: 'sine', spread: 40, vol: 0.055 },
  kairo: { freq: 220, wave: 'sawtooth', spread: 30, vol: 0.04 },
  echo: { freq: 370, wave: 'triangle', spread: 110, vol: 0.05 },
  mora: { freq: 440, wave: 'sine', spread: 80, vol: 0.065 },
  vesper: { freq: 600, wave: 'square', spread: 100, vol: 0.045 },
  chronos: { freq: 145, wave: 'sawtooth', spread: 25, vol: 0.055 },
  umbra: { freq: 155, wave: 'square', spread: 45, vol: 0.052 },
  velora: { freq: 510, wave: 'sine', spread: 85, vol: 0.068 },
  aurelio: { freq: 170, wave: 'triangle', spread: 35, vol: 0.075 },
  alba: { freq: 540, wave: 'sine', spread: 60, vol: 0.068 },
  corvo: { freq: 260, wave: 'square', spread: 55, vol: 0.048 },
  nacar: { freq: 185, wave: 'triangle', spread: 28, vol: 0.062 },
  iris: { freq: 620, wave: 'sine', spread: 95, vol: 0.055 },
  belen: { freq: 420, wave: 'triangle', spread: 48, vol: 0.058 },
  cefiro: { freq: 310, wave: 'sawtooth', spread: 70, vol: 0.048 },
  niobe: { freq: 720, wave: 'sine', spread: 60, vol: 0.065 },
  primordial: { freq: 128, wave: 'sawtooth', spread: 40, vol: 0.06 },
  heraldo: { freq: 138, wave: 'square', spread: 50, vol: 0.064 },
  vega: { freq: 470, wave: 'triangle', spread: 65, vol: 0.062 },
  velox: { freq: 360, wave: 'square', spread: 85, vol: 0.054 },
  astrea: { freq: 650, wave: 'sine', spread: 90, vol: 0.06 },
  archivista: { freq: 132, wave: 'triangle', spread: 40, vol: 0.07 },
  caligrafo: { freq: 215, wave: 'triangle', spread: 42, vol: 0.056 },
  musa: { freq: 580, wave: 'sine', spread: 75, vol: 0.06 },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private currentTrack: TrackId = 'none';
  private stepIndex = 0;
  private timer: number | null = null;
  private muted = false;
  private voiceCooldown = 0;

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.knee.value = 12;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.14;
      compressor.connect(this.ctx.destination);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.96;
      this.masterGain.connect(compressor);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 1.15;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.9;
      this.sfxGain.connect(this.masterGain);

      // Build reusable noise buffer for drums/slashes
      const length = Math.floor(this.ctx.sampleRate * 0.5);
      this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.96, this.ctx.currentTime, 0.03);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playTrack(track: TrackId): void {
    if (track === this.currentTrack) return;
    this.currentTrack = track;
    this.stepIndex = 0;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (track === 'none') return;

    const pattern = TRACKS[track];
    const stepMs = (60 / pattern.bpm / pattern.stepsPerBeat) * 1000;

    const tick = () => {
      if (!this.ctx || this.ctx.state !== 'running' || !this.musicGain || this.muted) return;
      const idx = this.stepIndex % pattern.length;
      const durSec = stepMs / 1000;
      const now = this.ctx.currentTime;

      const lead = pattern.lead[idx];
      if (lead !== null && lead !== undefined) {
        if (pattern.leadInst) {
          this.playInstrument(midiToHz(lead), pattern.leadInst, pattern.leadVol, durSec * 1.45, now, this.musicGain);
        } else {
          this.playTone(midiToHz(lead), pattern.leadWave, pattern.leadVol, durSec * 1.45, now, this.musicGain);
        }
      }
      const bass = pattern.bass[idx];
      if (bass !== null && bass !== undefined) {
        if (pattern.bassInst) {
          this.playInstrument(midiToHz(bass), pattern.bassInst, pattern.bassVol, durSec * 1.85, now, this.musicGain);
        } else {
          this.playTone(midiToHz(bass), pattern.bassWave, pattern.bassVol, durSec * 1.85, now, this.musicGain);
        }
      }
      if (pattern.arp && pattern.arpVol) {
        const arp = pattern.arp[idx];
        if (arp !== null && arp !== undefined) {
          if (pattern.arpInst) {
            this.playInstrument(midiToHz(arp), pattern.arpInst, pattern.arpVol, durSec * 0.9, now, this.musicGain);
          } else if (pattern.arpWave) {
            this.playTone(midiToHz(arp), pattern.arpWave, pattern.arpVol, durSec * 0.85, now, this.musicGain);
          }
        }
      }
      if (pattern.counter && pattern.counterInst && pattern.counterVol) {
        const ctr = pattern.counter[idx];
        if (ctr !== null && ctr !== undefined) {
          this.playInstrument(midiToHz(ctr), pattern.counterInst, pattern.counterVol, durSec * 2.4, now, this.musicGain);
        }
      }
      if (pattern.drums && pattern.drumVol) {
        const d = pattern.drums[idx];
        if (d === 'k') this.playKick(pattern.drumVol, now);
        else if (d === 's') this.playSnare(pattern.drumVol * 0.75, now);
        else if (d === 'h') this.playHat(pattern.drumVol * 0.45, now);
        else if (d === 't') this.playClockTick(pattern.drumVol * 0.7, now);
        else if (d === 'p') this.playTom(pattern.drumVol * 0.95, now);
      }
      this.stepIndex++;
    };

    tick();
    this.timer = window.setInterval(tick, stepMs);
  }

  public stop(): void {
    this.playTrack('none');
  }

  private playInstrument(
    freq: number,
    inst: InstrumentId,
    vol: number,
    dur: number,
    t: number,
    dest: AudioNode
  ): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const safeDur = Math.max(0.06, dur);

    switch (inst) {
      case 'chiptune': {
        const osc = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, t);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(3200, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur);
        osc.connect(flt); flt.connect(g); g.connect(dest);
        osc.start(t); osc.stop(t + safeDur + 0.03);
        break;
      }
      case 'guitar': {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, t); o1.detune.setValueAtTime(-6, t);
        o2.type = 'sawtooth'; o2.frequency.setValueAtTime(freq, t); o2.detune.setValueAtTime(6, t);
        sub.type = 'triangle'; sub.frequency.setValueAtTime(freq * 0.5, t);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(2100, t);
        flt.frequency.exponentialRampToValueAtTime(780, t + safeDur);
        flt.Q.setValueAtTime(2.0, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.72, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.15);
        o1.connect(flt); o2.connect(flt); sub.connect(flt); flt.connect(g); g.connect(dest);
        o1.start(t); o2.start(t); sub.start(t);
        o1.stop(t + safeDur * 1.18); o2.stop(t + safeDur * 1.18); sub.stop(t + safeDur * 1.18);
        break;
      }
      case 'piano': {
        const f = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const h3 = ctx.createOscillator();
        const g = ctx.createGain();
        const g2 = ctx.createGain();
        const g3 = ctx.createGain();
        f.type = 'triangle'; f.frequency.setValueAtTime(freq, t);
        h2.type = 'sine'; h2.frequency.setValueAtTime(freq * 2, t);
        h3.type = 'sine'; h3.frequency.setValueAtTime(freq * 3, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.5);
        g2.gain.value = 0.34;
        g3.gain.value = 0.1;
        f.connect(g); h2.connect(g2); g2.connect(g); h3.connect(g3); g3.connect(g); g.connect(dest);
        f.start(t); h2.start(t); h3.start(t);
        f.stop(t + safeDur * 1.55); h2.stop(t + safeDur * 1.55); h3.stop(t + safeDur * 1.55);
        break;
      }
      case 'musicbox': {
        const f = ctx.createOscillator();
        const sh = ctx.createOscillator();
        const g = ctx.createGain();
        const gs = ctx.createGain();
        f.type = 'sine'; f.frequency.setValueAtTime(freq, t);
        sh.type = 'sine'; sh.frequency.setValueAtTime(freq * 3, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.9);
        gs.gain.setValueAtTime(vol * 0.25, t);
        gs.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.24, safeDur * 0.7));
        f.connect(g); g.connect(dest);
        sh.connect(gs); gs.connect(dest);
        f.start(t); sh.start(t);
        f.stop(t + safeDur * 1.95); sh.stop(t + safeDur * 0.8 + 0.05);
        break;
      }
      case 'strings': {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, t); o1.detune.setValueAtTime(-8, t);
        o2.type = 'sawtooth'; o2.frequency.setValueAtTime(freq, t); o2.detune.setValueAtTime(8, t);
        flt.type = 'lowpass'; flt.frequency.setValueAtTime(1450, t);
        const atk = Math.min(0.08, safeDur * 0.35);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.65, t + atk);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.35);
        o1.connect(flt); o2.connect(flt); flt.connect(g); g.connect(dest);
        o1.start(t); o2.start(t);
        o1.stop(t + safeDur * 1.4); o2.stop(t + safeDur * 1.4);
        break;
      }
      case 'organ': {
        const f = ctx.createOscillator();
        const oct = ctx.createOscillator();
        const fifth = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        const gf = ctx.createGain();
        f.type = 'square'; f.frequency.setValueAtTime(freq, t);
        oct.type = 'triangle'; oct.frequency.setValueAtTime(freq * 2, t);
        fifth.type = 'sine'; fifth.frequency.setValueAtTime(freq * 1.498, t);
        gf.gain.value = 0.28;
        flt.type = 'lowpass'; flt.frequency.setValueAtTime(2200, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.72, t + 0.015);
        g.gain.setValueAtTime(vol * 0.65, t + Math.max(0.02, safeDur * 0.8));
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.25);
        f.connect(flt); oct.connect(flt); fifth.connect(gf); gf.connect(flt);
        flt.connect(g); g.connect(dest);
        f.start(t); oct.start(t); fifth.start(t);
        f.stop(t + safeDur * 1.3); oct.stop(t + safeDur * 1.3); fifth.stop(t + safeDur * 1.3);
        break;
      }
      case 'bell': {
        const f = ctx.createOscillator();
        const m = ctx.createOscillator();
        const g = ctx.createGain();
        const gm = ctx.createGain();
        f.type = 'sine'; f.frequency.setValueAtTime(freq, t);
        m.type = 'sine'; m.frequency.setValueAtTime(freq * 2.756, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 2.1);
        gm.gain.setValueAtTime(vol * 0.32, t);
        gm.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 0.9);
        f.connect(g); g.connect(dest);
        m.connect(gm); gm.connect(dest);
        f.start(t); m.start(t);
        f.stop(t + safeDur * 2.15); m.stop(t + safeDur * 0.95);
        break;
      }
      case 'pizzicato': {
        const f = ctx.createOscillator();
        const p = ctx.createOscillator();
        const g = ctx.createGain();
        const gp = ctx.createGain();
        f.type = 'triangle'; f.frequency.setValueAtTime(freq, t);
        p.type = 'sine'; p.frequency.setValueAtTime(freq * 2, t);
        const decay = Math.min(0.18, safeDur * 0.65);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
        gp.gain.value = 0.25;
        f.connect(g); p.connect(gp); gp.connect(g); g.connect(dest);
        f.start(t); p.start(t);
        f.stop(t + decay + 0.03); p.stop(t + decay + 0.03);
        break;
      }
      case 'brass': {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, t); o1.detune.setValueAtTime(-5, t);
        o2.type = 'sawtooth'; o2.frequency.setValueAtTime(freq, t); o2.detune.setValueAtTime(5, t);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(580, t);
        flt.frequency.exponentialRampToValueAtTime(2400, t + Math.min(0.07, safeDur * 0.3));
        flt.frequency.exponentialRampToValueAtTime(980, t + safeDur * 1.15);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.72, t + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.2);
        o1.connect(flt); o2.connect(flt); flt.connect(g); g.connect(dest);
        o1.start(t); o2.start(t);
        o1.stop(t + safeDur * 1.25); o2.stop(t + safeDur * 1.25);
        break;
      }
      case 'slapbass': {
        const f = ctx.createOscillator();
        const snap = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        f.type = 'triangle'; f.frequency.setValueAtTime(freq, t);
        snap.type = 'sawtooth'; snap.frequency.setValueAtTime(freq, t);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(1100, t);
        flt.frequency.exponentialRampToValueAtTime(260, t + Math.min(0.14, safeDur * 0.65));
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 0.9);
        f.connect(g); snap.connect(flt); flt.connect(g); g.connect(dest);
        f.start(t); snap.start(t);
        f.stop(t + safeDur + 0.03); snap.stop(t + safeDur + 0.03);
        break;
      }
      case 'flute': {
        const f = ctx.createOscillator();
        const vib = ctx.createOscillator();
        const vibG = ctx.createGain();
        const g = ctx.createGain();
        f.type = 'sine'; f.frequency.setValueAtTime(freq, t);
        vib.type = 'sine'; vib.frequency.setValueAtTime(5.5, t);
        vibG.gain.value = 3.2;
        vib.connect(vibG); vibG.connect(f.frequency);
        const atk = Math.min(0.05, safeDur * 0.25);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + atk);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.25);
        f.connect(g); g.connect(dest);
        f.start(t); vib.start(t);
        f.stop(t + safeDur * 1.3); vib.stop(t + safeDur * 1.3);
        break;
      }
      case 'harp': {
        const f = ctx.createOscillator();
        const h = ctx.createOscillator();
        const g = ctx.createGain();
        const gh = ctx.createGain();
        f.type = 'triangle'; f.frequency.setValueAtTime(freq, t);
        h.type = 'sine'; h.frequency.setValueAtTime(freq * 2, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.55);
        gh.gain.value = 0.28;
        f.connect(g); h.connect(gh); gh.connect(g); g.connect(dest);
        f.start(t); h.start(t);
        f.stop(t + safeDur * 1.6); h.stop(t + safeDur * 1.6);
        break;
      }
    }
  }

  private playTone(
    freq: number,
    wave: OscillatorType,
    vol: number,
    dur: number,
    startTime: number,
    dest: AudioNode,
    endFreq?: number
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + dur);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.04, dur));

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + Math.max(0.05, dur + 0.02));
  }

  private playTom(vol: number, now: number): void {
    if (!this.musicGain) return;
    this.playTone(195, 'triangle', vol * 1.15, 0.13, now, this.musicGain, 76);
  }

  private playKick(vol: number, now: number): void {
    if (!this.musicGain) return;
    this.playTone(135, 'sine', vol * 1.4, 0.14, now, this.musicGain, 38);
  }

  private playSnare(vol: number, now: number): void {
    if (!this.ctx || !this.noiseBuffer || !this.musicGain) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1100;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(now);
    src.stop(now + 0.1);
  }

  private playHat(vol: number, now: number): void {
    if (!this.ctx || !this.noiseBuffer || !this.musicGain) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 5200;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(now);
    src.stop(now + 0.04);
  }

  private playClockTick(vol: number, now: number): void {
    if (!this.musicGain) return;
    this.playTone(1240, 'square', vol * 0.45, 0.028, now, this.musicGain, 480);
  }

  // --- SFX ---
  public playVoice(voice: VoiceId = 'narrator'): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    const now = performance.now();
    if (now - this.voiceCooldown < 38) return;
    this.voiceCooldown = now;
    const p = VOICE_PROFILES[voice];
    const freq = p.freq + (Math.random() * 2 - 1) * p.spread;
    this.playTone(freq, p.wave, p.vol, 0.055, this.ctx.currentTime, this.sfxGain);
  }

  public sfxMove(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    this.playTone(540, 'square', 0.04, 0.035, this.ctx.currentTime, this.sfxGain);
  }

  public sfxSelect(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    this.playTone(720, 'square', 0.055, 0.045, t, this.sfxGain);
    this.playTone(960, 'square', 0.045, 0.06, t + 0.03, this.sfxGain);
  }

  public sfxBack(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    this.playTone(360, 'square', 0.045, 0.06, this.ctx.currentTime, this.sfxGain, 220);
  }

  public sfxSlash(crit = false): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || !this.noiseBuffer || this.muted) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(crit ? 2800 : 1800, t);
    filter.frequency.exponentialRampToValueAtTime(300, t + 0.16);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(crit ? 0.24 : 0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.2);

    if (crit) {
      this.playTone(880, 'triangle', 0.14, 0.22, t, this.sfxGain, 220);
      this.playTone(1320, 'square', 0.08, 0.16, t + 0.02, this.sfxGain, 660);
    }
  }

  public sfxHitEnemy(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    this.playTone(210, 'sawtooth', 0.14, 0.16, this.ctx.currentTime, this.sfxGain, 55);
  }

  public sfxHurtPlayer(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    this.playTone(180, 'sawtooth', 0.18, 0.14, t, this.sfxGain, 62);
    this.playTone(120, 'square', 0.12, 0.16, t + 0.03, this.sfxGain, 42);
  }

  public sfxGraze(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    this.playTone(1480, 'sine', 0.055, 0.045, this.ctx.currentTime, this.sfxGain, 1980);
  }

  public sfxJump(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    this.playTone(320, 'triangle', 0.07, 0.09, this.ctx.currentTime, this.sfxGain, 620);
  }

  public sfxHeal(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    [523, 659, 784, 1046].forEach((f, i) => {
      this.playTone(f, 'triangle', 0.08, 0.18, t + i * 0.055, this.sfxGain!);
    });
  }

  public sfxSpare(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    [587, 740, 880, 1175].forEach((f, i) => {
      this.playTone(f, 'sine', 0.1, 0.45, t + i * 0.07, this.sfxGain!);
    });
  }

  public sfxSave(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    [440, 554, 659, 880].forEach((f, i) => {
      this.playTone(f, 'triangle', 0.09, 0.35, t + i * 0.06, this.sfxGain!);
    });
  }

  public sfxSecret(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    [523, 622, 740, 932, 1046].forEach((f, i) => {
      this.playTone(f, 'sine', 0.1, 0.38, t + i * 0.085, this.sfxGain!);
    });
  }

  public sfxBattleStart(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    [330, 0, 330, 0, 440].forEach((f, i) => {
      if (f > 0) this.playTone(f, 'square', 0.09, 0.08, t + i * 0.07, this.sfxGain!);
    });
  }

  public sfxFootstep(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    this.playTone(110 + Math.random() * 25, 'triangle', 0.032, 0.035, this.ctx.currentTime, this.sfxGain, 65);
  }

  public sfxPhaseShift(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    this.playTone(220, 'sawtooth', 0.12, 0.5, t, this.sfxGain, 880);
    this.playTone(440, 'triangle', 0.11, 0.65, t + 0.15, this.sfxGain, 110);
  }

  public sfxParry(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    // Crisp metallic nail-ring clang
    this.playTone(1380, 'triangle', 0.2, 0.22, t, this.sfxGain, 980);
    this.playTone(2070, 'square', 0.09, 0.14, t, this.sfxGain, 1480);
    this.playTone(410, 'sine', 0.14, 0.16, t + 0.01, this.sfxGain, 180);
  }

  public sfxDash(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || !this.noiseBuffer || this.muted) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, t);
    filter.frequency.exponentialRampToValueAtTime(320, t + 0.14);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.16);
  }

  public sfxFocus(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    this.playTone(293, 'sine', 0.11, 0.42, t, this.sfxGain, 587);
    this.playTone(440, 'triangle', 0.09, 0.45, t + 0.08, this.sfxGain, 880);
  }

  public sfxBench(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.sfxGain || this.muted) return;
    const t = this.ctx.currentTime;
    // Soft resting harp chord
    [293.66, 349.23, 440, 587.33].forEach((f, i) => {
      this.playTone(f, 'sine', 0.09, 0.9, t + i * 0.09, this.sfxGain!);
    });
  }
}

export const sound = new SoundEngine();
