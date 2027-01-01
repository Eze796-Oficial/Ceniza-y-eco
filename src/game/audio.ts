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
  | 'harp'
  | 'marimba'
  | 'kalimba'
  | 'rhodes'
  | 'cello'
  | 'accordion'
  | 'vibraphone'
  | 'koto'
  | 'nylon'
  | 'trumpet'
  | 'ocarina'
  | 'synthpad'
  | 'acid'
  | 'harpsichord'
  | 'choir'
  | 'glockenspiel'
  | 'steeldrum'
  | 'sitar'
  | 'sax'
  | 'synthbrass';

export type DrumHit =
  | 'k' // kick
  | 'K' // punchy double-accent sub kick
  | 's' // snare
  | 'c' // handclap
  | 'h' // closed hi-hat
  | 'o' // open hi-hat
  | 'r' // woody rimshot / clave
  | 'g' // warm conga / bongo
  | 'x' // soft shaker
  | 't' // clockwork woodblock / tick
  | 'p' // deep concert tom
  | 'b' // metallic cowbell / agogo
  | null;

interface TrackPattern {
  bpm: number;
  stepsPerBeat: number;
  length: number;
  swing?: number; // 0 to 0.2 — grooves odd steps slightly late
  reverb?: number; // 0 to 0.55 — subtle spatial echo send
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
  layerInst?: InstrumentId;
  layerVol?: number;
  layer?: (number | null)[];
  drums?: DrumHit[];
  drumVol?: number;
  drop?: {
    leadInst?: InstrumentId;
    counterInst?: InstrumentId;
    layerInst?: InstrumentId;
    lead?: (number | null)[];
    bass?: (number | null)[];
    arp?: (number | null)[];
    counter?: (number | null)[];
    layer?: (number | null)[];
    drums?: DrumHit[];
  };
}

// Hand-composed emotional monochrome chiptune leitmotifs (D minor / A minor / F# minor)
const TRACKS: Record<Exclude<TrackId, 'none'>, TrackPattern> = {
  // Haunting kalimba & cello waltz ("Nana de Ceniza")
  title: {
    bpm: 94,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.38,
    leadWave: 'triangle',
    leadInst: 'kalimba',
    leadVol: 0.145,
    lead: [
      74, null, 77, null, 81, null, 79, 77,
      76, null, null, null, 72, null, 74, null,
      70, null, 74, null, 77, null, 76, 74,
      72, null, null, null, 69, null, null, null,
    ],
    bassWave: 'sine',
    bassInst: 'cello',
    bassVol: 0.115,
    bass: [
      50, null, null, null, 57, null, null, null,
      48, null, null, null, 55, null, null, null,
      46, null, null, null, 53, null, null, null,
      45, null, null, null, 52, null, null, null,
    ],
    arpWave: 'triangle',
    arpInst: 'harp',
    arpVol: 0.052,
    arp: [
      62, 65, 69, 65, 62, 65, 69, 65,
      60, 64, 67, 64, 60, 64, 67, 64,
      58, 62, 65, 62, 58, 62, 65, 62,
      57, 61, 64, 61, 57, 60, 64, 60,
    ],
    counterInst: 'rhodes',
    counterVol: 0.045,
    counter: [
      62, null, null, null, null, null, null, null,
      60, null, null, null, null, null, null, null,
      58, null, null, null, null, null, null, null,
      57, null, null, null, 57, null, null, null,
    ],
  },

  ruins: {
    bpm: 102,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.06,
    reverb: 0.34,
    leadWave: 'triangle',
    leadInst: 'ocarina',
    leadVol: 0.115,
    lead: [
      69, null, 72, null, 76, null, null, 74,
      72, null, 71, null, 69, null, null, null,
      65, null, 69, null, 72, null, null, 71,
      69, null, 67, null, 64, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'cello',
    bassVol: 0.11,
    bass: [
      45, null, null, null, 52, null, null, null,
      45, null, null, null, 52, null, null, null,
      41, null, null, null, 48, null, null, null,
      43, null, null, null, 40, null, null, null,
    ],
    arpWave: 'sine',
    arpInst: 'nylon',
    arpVol: 0.065,
    arp: [
      57, 60, 64, 69, 64, 60, 57, null,
      57, 60, 64, 69, 64, 60, 57, null,
      53, 57, 60, 65, 60, 57, 53, null,
      55, 59, 62, 67, 52, 56, 59, 64,
    ],
    drums: [
      'g', null, 'x', null, null, null, 'r', null,
      'g', null, 'x', null, null, 'g', 'x', null,
      'g', null, 'x', null, null, null, 'r', null,
      'g', null, 'x', 'r', 'g', null, 'x', null,
    ],
    drumVol: 0.065,
  },

  forest: {
    bpm: 120,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.11,
    reverb: 0.22,
    leadWave: 'square',
    leadInst: 'marimba',
    leadVol: 0.135,
    lead: [
      74, null, 77, 79, 81, null, 77, null,
      76, null, 74, 72, 74, null, null, null,
      70, null, 74, 76, 77, null, 74, null,
      72, null, 70, 69, 72, null, 76, null,
    ],
    bassWave: 'triangle',
    bassInst: 'pizzicato',
    bassVol: 0.13,
    bass: [
      50, null, 57, null, 50, null, 57, null,
      48, null, 55, null, 48, null, 55, null,
      46, null, 53, null, 46, null, 53, null,
      45, null, 52, null, 45, null, 57, null,
    ],
    arpInst: 'kalimba',
    arpVol: 0.048,
    arp: [
      62, null, 69, null, 65, null, 69, null,
      60, null, 67, null, 64, null, 67, null,
      58, null, 65, null, 62, null, 65, null,
      57, null, 64, null, 60, null, 64, null,
    ],
    counterInst: 'flute',
    counterVol: 0.048,
    counter: [
      null, null, null, null, 74, null, null, null,
      null, null, null, null, 72, null, null, null,
      null, null, null, null, 70, null, null, null,
      null, null, null, null, 69, null, 72, null,
    ],
    drums: [
      'k', null, 'x', 'g', 'r', null, 'x', 'g',
      'k', null, 'x', null, 'r', 'g', 'x', 'o',
      'k', null, 'x', 'g', 'r', null, 'x', 'g',
      'k', null, 'g', 'r', 'c', null, 'x', 'g',
    ],
    drumVol: 0.085,
  },

  clock: {
    bpm: 116,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.06,
    reverb: 0.24,
    leadWave: 'square',
    leadInst: 'harpsichord',
    leadVol: 0.095,
    lead: [
      69, null, 68, null, 69, null, 72, null,
      71, null, 68, null, 64, null, null, null,
      69, null, 72, null, 74, null, 76, null,
      75, null, 71, null, 68, null, 64, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'acid',
    bassVol: 0.09,
    bass: [
      45, null, null, 45, 52, null, null, null,
      44, null, null, 44, 51, null, null, null,
      45, null, null, 45, 53, null, null, null,
      47, null, null, 47, 52, null, 51, null,
    ],
    arpInst: 'glockenspiel',
    arpVol: 0.042,
    arp: [
      81, null, null, null, 84, null, null, null,
      83, null, null, null, 80, null, null, null,
      81, null, null, null, 86, null, null, null,
      87, null, null, null, 83, null, 80, null,
    ],
    drums: [
      'k', 't', 'r', 't', 'c', 't', 'o', 't',
      'k', 't', 'r', 'x', 'c', 't', 's', 'b',
      'k', 't', 'r', 't', 'c', 't', 'o', 't',
      'k', 'r', 't', 'b', 'c', 't', 's', 't',
    ],
    drumVol: 0.095,
  },

  sanctuary: {
    bpm: 80,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.42,
    leadWave: 'sine',
    leadInst: 'choir',
    leadVol: 0.13,
    lead: [
      74, null, null, null, 77, null, null, null,
      81, null, null, null, 79, null, 77, null,
      76, null, null, null, 72, null, null, null,
      74, null, null, null, null, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'cello',
    bassVol: 0.115,
    bass: [
      50, null, null, null, null, null, null, null,
      46, null, null, null, null, null, null, null,
      48, null, null, null, null, null, null, null,
      45, null, null, null, null, null, null, null,
    ],
    arpWave: 'sine',
    arpInst: 'vibraphone',
    arpVol: 0.055,
    arp: [
      62, null, 69, null, 65, null, 74, null,
      58, null, 65, null, 62, null, 70, null,
      60, null, 67, null, 64, null, 72, null,
      57, null, 64, null, 61, null, 69, null,
    ],
    counterInst: 'harp',
    counterVol: 0.04,
    counter: [
      69, null, null, null, 74, null, null, null,
      65, null, null, null, 70, null, null, null,
      67, null, null, null, 72, null, null, null,
      64, null, null, null, 69, null, null, null,
    ],
  },

  secret: {
    bpm: 88,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.4,
    leadWave: 'sine',
    leadInst: 'kalimba',
    leadVol: 0.125,
    lead: [
      81, null, 79, null, 75, null, null, null,
      74, null, 71, null, 75, null, null, null,
      83, null, 81, null, 79, null, null, null,
      74, null, 69, null, null, null, null, null,
    ],
    bassWave: 'sine',
    bassInst: 'synthpad',
    bassVol: 0.105,
    bass: [
      45, null, null, null, 52, null, null, null,
      43, null, null, null, 50, null, null, null,
      41, null, null, null, 48, null, null, null,
      40, null, null, null, 47, null, null, null,
    ],
    counterInst: 'ocarina',
    counterVol: 0.045,
    counter: [
      null, null, 69, null, null, null, 71, null,
      null, null, 67, null, null, null, 71, null,
      null, null, 72, null, null, null, 71, null,
      null, null, 69, null, null, null, null, null,
    ],
    drums: [
      null, null, 'x', null, null, null, 'r', null,
      null, null, 'x', null, null, null, 'x', null,
      null, null, 'x', null, null, null, 'r', null,
      null, null, 'x', null, null, 'r', null, null,
    ],
    drumVol: 0.048,
  },

  battle_normal: {
    bpm: 138,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.09,
    reverb: 0.14,
    leadWave: 'square',
    leadInst: 'rhodes',
    leadVol: 0.125,
    lead: [
      69, 69, 72, null, 76, null, 74, 72,
      71, null, 69, null, 64, null, null, null,
      69, 69, 72, null, 77, null, 76, 74,
      76, null, 74, 71, 72, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'slapbass',
    bassVol: 0.145,
    bass: [
      45, 45, 52, 45, 45, 45, 52, 45,
      40, 40, 47, 40, 40, 40, 47, 40,
      41, 41, 48, 41, 41, 41, 48, 41,
      43, 43, 50, 43, 40, 40, 44, 47,
    ],
    arpInst: 'nylon',
    arpVol: 0.052,
    arp: [
      null, 64, null, 69, null, 64, null, 69,
      null, 59, null, 64, null, 59, null, 64,
      null, 60, null, 65, null, 60, null, 65,
      null, 62, null, 67, null, 64, null, 68,
    ],
    drums: [
      'k', null, 'h', 'r', 'c', null, 'o', null,
      'k', 'k', 'x', null, 'c', null, 'h', 'r',
      'k', null, 'h', 'r', 'c', null, 'o', null,
      'k', null, 'r', 'c', 'k', 's', 'o', 'x',
    ],
    drumVol: 0.105,
  },

  boss_mora: {
    bpm: 134,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.05,
    reverb: 0.22,
    leadWave: 'triangle',
    leadInst: 'accordion',
    leadVol: 0.125,
    lead: [
      74, null, 77, 81, 82, 81, 77, null,
      76, null, 74, 72, 74, null, 69, null,
      70, null, 74, 77, 79, 77, 74, null,
      76, null, 72, 74, 73, null, 69, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'cello',
    bassVol: 0.12,
    bass: [
      50, 50, 50, null, 57, 50, 50, null,
      48, 48, 48, null, 55, 48, 48, null,
      46, 46, 46, null, 53, 46, 46, null,
      45, 45, 52, 45, 49, null, 45, null,
    ],
    arpWave: 'square',
    arpInst: 'nylon',
    arpVol: 0.058,
    arp: [
      62, 65, 69, 74, 69, 65, 62, 65,
      60, 64, 67, 72, 67, 64, 60, 64,
      58, 62, 65, 70, 65, 62, 58, 62,
      57, 61, 64, 69, 64, 61, 57, 61,
    ],
    drums: [
      'K', null, 'x', 'g', 'c', null, 'o', null,
      'k', 'k', 'g', null, 'c', null, 'r', 's',
      'K', null, 'x', 'g', 'c', null, 'o', null,
      'k', 'g', 's', 'k', 'c', 's', 'K', 's',
    ],
    drumVol: 0.11,
  },

  // VÍSPERA — F# minor glamorous electro-swing / disco showstopper (sax, slapbass, rhodes & synthbrass)
  boss_vesper: {
    bpm: 148,
    stepsPerBeat: 2,
    length: 64,
    swing: 0.06,
    reverb: 0.24,
    leadWave: 'sawtooth',
    leadInst: 'sax',
    leadVol: 0.135,
    lead: [
      // Bar 1 (F#m) — spotlight entrance
      73, null, 78, 81, 80, null, 78, 73,
      // Bar 2 (Dmaj7) — velvet leap & cascade
      78, null, 81, 85, 81, 78, 74, null,
      // Bar 3 (Bm7) — swaggering step
      71, null, 74, 78, 76, null, 74, 71,
      // Bar 4 (C#7) — dazzling turnaround
      73, 75, 77, 80, 77, null, 73, null,
      // Bar 5 (F#m) — high chorus burst
      81, null, 85, 83, 81, 78, 73, 78,
      // Bar 6 (E6) — dramatic glide
      83, null, 80, 76, 80, 83, 80, null,
      // Bar 7 (Dmaj7 → Bm7) — soaring climb
      81, 83, 85, 86, 85, 81, 78, 74,
      // Bar 8 (C#7) — flashy curtain flourish
      77, null, 80, 83, 85, 83, 80, 77,
    ],
    bassWave: 'sawtooth',
    bassInst: 'slapbass',
    bassVol: 0.125,
    bass: [
      42, 54, 42, 54, 42, 54, 45, 57,
      38, 50, 38, 50, 38, 50, 40, 52,
      47, 59, 47, 59, 47, 59, 45, 57,
      37, 49, 37, 49, 40, 41, 44, 49,
      42, 54, 42, 54, 45, 57, 49, 54,
      40, 52, 40, 52, 44, 56, 47, 52,
      38, 50, 38, 50, 47, 59, 47, 59,
      37, 49, 37, 49, 41, 44, 47, 49,
    ],
    arpWave: 'sine',
    arpInst: 'rhodes',
    arpVol: 0.06,
    arp: [
      null, 69, null, 73, null, 66, null, 73,
      null, 69, null, 73, null, 74, null, 78,
      null, 69, null, 74, null, 71, null, 78,
      null, 65, null, 68, null, 71, null, 73,
      null, 69, null, 73, null, 78, null, 73,
      null, 68, null, 71, null, 76, null, 71,
      null, 69, null, 74, null, 71, null, 74,
      null, 65, null, 68, null, 71, 73, null,
    ],
    counterInst: 'synthbrass',
    counterVol: 0.072,
    counter: [
      66, null, null, null, null, null, 69, null,
      69, null, null, null, 73, null, null, null,
      71, null, null, null, null, null, 74, null,
      73, null, null, null, 77, null, 73, null,
      66, null, 73, null, null, null, 69, null,
      68, null, 71, null, null, null, 76, null,
      69, null, 74, null, 71, null, 74, null,
      73, null, 77, null, 80, null, 77, null,
    ],
    drums: [
      'K', 'o', 'c', 'o', 'K', 'h', 's', 'o',
      'K', 'o', 'c', 'o', 'K', 'b', 's', 'o',
      'K', 'o', 'c', 'o', 'K', 'h', 's', 'o',
      'K', 'k', 'c', 'b', 'p', 's', 'o', 's',
      'K', 'o', 'c', 'o', 'K', 'b', 's', 'o',
      'K', 'o', 'c', 'o', 'K', 'h', 's', 'o',
      'K', 'o', 'c', 'b', 'K', 'o', 'c', 'o',
      'K', 's', 'p', 'p', 'c', 's', 'o', 'K',
    ],
    drumVol: 0.12,
    // Brand-new 8-bar euphoric DROP chorus (Dmaj7 → E6 → F#m9 → C#7 | Dmaj7 → E6 → G#m7b5 → C#7)
    // Roles flip: soaring synthbrass anthem takes lead while sax answers with fiery harmony hooks!
    drop: {
      leadInst: 'synthbrass',
      counterInst: 'sax',
      lead: [
        // Bar 1 (Dmaj7) — explosive triumphant lift!
        86, null, 85, 81, 86, null, 85, 81,
        // Bar 2 (E6) — dazzling upward climb
        83, null, 80, 83, 88, 86, 83, null,
        // Bar 3 (F#m9) — iconic soaring hook
        85, null, 81, 78, 80, 81, 85, null,
        // Bar 4 (C#7) — sharp brass fanfare turnaround
        83, 80, 77, null, 80, 83, 85, null,
        // Bar 5 (Dmaj7) — anthemic repeat with higher syncopation
        86, 85, 86, null, 90, 88, 85, 81,
        // Bar 6 (E6) — sparkling disco cascade
        88, null, 83, 80, 76, 80, 83, 88,
        // Bar 7 (G#m7b5) — dramatic tension spike
        86, null, 83, 80, 83, null, 86, 85,
        // Bar 8 (C#7) — roaring finale run
        85, 83, 80, 77, 80, 83, 85, null,
      ],
      bass: [
        38, 50, 38, 50, 45, 57, 38, 50,
        40, 52, 40, 52, 47, 59, 40, 52,
        42, 54, 42, 54, 49, 54, 45, 57,
        37, 49, 40, 41, 44, 49, 44, 49,
        38, 50, 38, 50, 45, 57, 50, 45,
        40, 52, 40, 52, 44, 56, 47, 52,
        44, 56, 44, 56, 47, 59, 44, 56,
        37, 49, 37, 49, 41, 44, 47, 49,
      ],
      arp: [
        66, 69, 73, 74, 78, 74, 73, 69,
        68, 71, 73, 76, 80, 76, 73, 71,
        69, 73, 76, 78, 81, 78, 76, 73,
        65, 68, 71, 73, 77, 73, 71, 68,
        66, 69, 73, 78, 81, 78, 74, 69,
        68, 71, 76, 80, 83, 80, 76, 71,
        68, 71, 74, 78, 83, 78, 74, 71,
        65, 68, 71, 77, 80, 77, 73, 68,
      ],
      counter: [
        null, null, 74, null, 78, 81, null, null,
        null, null, 76, null, 80, 83, null, null,
        null, 73, 78, 81, null, null, 78, 73,
        77, null, null, 80, 83, null, 77, null,
        null, null, 78, 81, 86, null, 81, null,
        null, 76, 80, 83, 88, null, 83, null,
        74, null, 80, null, 83, 80, 74, null,
        77, 80, null, 83, 85, 83, 80, 77,
      ],
      drums: [
        'K', 'o', 'c', 'o', 'K', 'o', 'c', 'b',
        'K', 'o', 'c', 'o', 'K', 's', 'o', 'k',
        'K', 'o', 'c', 'o', 'K', 'o', 'c', 'b',
        'K', 'k', 'c', 's', 'p', 'p', 'c', 'o',
        'K', 'o', 'c', 'b', 'K', 'o', 'c', 'o',
        'K', 'o', 'c', 'o', 'K', 'b', 's', 'o',
        'K', 'o', 'c', 'o', 'K', 'k', 'c', 'b',
        'K', 's', 'p', 'p', 'c', 's', 'o', 'K',
      ],
    },
  },

  boss_chronos: {
    bpm: 144,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.18,
    leadWave: 'sawtooth',
    leadInst: 'acid',
    leadVol: 0.105,
    lead: [
      69, null, 72, 69, 76, null, 75, null,
      74, 72, 71, 69, 68, null, 71, null,
      69, null, 76, 74, 77, null, 76, null,
      75, 76, 78, 79, 80, null, 76, null,
    ],
    bassWave: 'square',
    bassInst: 'slapbass',
    bassVol: 0.13,
    bass: [
      45, 45, null, 45, 52, 45, 44, 45,
      41, 41, null, 41, 48, 41, 40, 40,
      45, 45, null, 45, 53, 45, 52, 45,
      47, 47, 51, 51, 52, 52, 40, 40,
    ],
    arpInst: 'harpsichord',
    arpVol: 0.044,
    arp: [
      69, null, 72, null, 76, null, 75, null,
      69, null, 72, null, 76, null, 71, null,
      69, null, 74, null, 77, null, 76, null,
      71, null, 75, null, 76, null, 80, null,
    ],
    drums: [
      'K', 't', 's', 'b', 'k', 't', 'c', 'o',
      'K', 'k', 's', 't', 'k', 'r', 's', 'b',
      'K', 't', 's', 'b', 'k', 'k', 'c', 'o',
      'K', 's', 'b', 'c', 'K', 's', 's', 's',
    ],
    drumVol: 0.12,
  },

  // REY AURELIO (Jefe Final) — D minor royal epic (trumpet, cello, piano, choir + organ & synthbrass)
  boss_aurelio: {
    bpm: 152,
    stepsPerBeat: 2,
    length: 64,
    reverb: 0.28,
    leadWave: 'square',
    leadInst: 'trumpet',
    leadVol: 0.11,
    lead: [
      74, null, 77, 81, 86, null, 84, 81,
      82, 81, 79, 77, 76, null, 72, 74,
      70, null, 74, 77, 81, null, 79, 77,
      76, 74, 73, 74, 76, 79, 81, null,
      86, null, 84, 81, 82, null, 81, 79,
      81, null, 77, 74, 72, null, 76, 79,
      82, null, 86, 84, 81, 79, 77, 74,
      76, 77, 79, 81, 85, null, 86, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'cello',
    bassVol: 0.125,
    bass: [
      50, 50, 62, 50, 50, 50, 62, 50,
      46, 46, 58, 46, 48, 48, 60, 48,
      46, 46, 58, 46, 43, 43, 55, 43,
      45, 45, 57, 45, 49, 49, 57, 61,
      50, 50, 62, 50, 46, 46, 58, 46,
      48, 48, 60, 48, 41, 41, 53, 41,
      46, 46, 58, 46, 43, 43, 55, 43,
      45, 45, 57, 45, 49, 52, 57, 62,
    ],
    arpWave: 'triangle',
    arpInst: 'piano',
    arpVol: 0.06,
    arp: [
      62, 65, 69, 74, 77, 74, 69, 65,
      58, 62, 65, 70, 74, 70, 65, 62,
      60, 64, 67, 72, 76, 72, 67, 64,
      57, 61, 64, 69, 73, 69, 64, 61,
      62, 69, 74, 77, 70, 65, 62, 58,
      60, 67, 72, 76, 65, 69, 72, 77,
      58, 62, 65, 70, 67, 70, 74, 79,
      57, 61, 64, 69, 73, 69, 64, 61,
    ],
    counterInst: 'choir',
    counterVol: 0.062,
    counter: [
      62, null, null, null, 65, null, null, null,
      62, null, null, null, 60, null, null, null,
      58, null, null, null, 55, null, null, null,
      57, null, null, null, 61, null, 62, null,
      69, null, null, null, 70, null, null, null,
      72, null, null, null, 69, null, null, null,
      70, null, null, null, 67, null, null, null,
      69, null, 73, null, 74, null, null, null,
    ],
    layerInst: 'organ',
    layerVol: 0.048,
    layer: [
      50, null, null, null, 50, null, null, null,
      46, null, null, null, 48, null, null, null,
      46, null, null, null, 43, null, null, null,
      45, null, null, null, 49, null, null, null,
      50, null, null, null, 46, null, null, null,
      48, null, null, null, 41, null, null, null,
      46, null, null, null, 43, null, null, null,
      45, null, 49, null, 50, null, null, null,
    ],
    drums: [
      'K', 'h', 's', 'o', 'k', 'k', 'c', 'h',
      'K', 'h', 's', 'r', 'k', 's', 's', 'o',
      'K', 'h', 's', 'o', 'k', 'k', 'c', 'h',
      'K', 's', 'p', 's', 'K', 'p', 'K', 's',
      'K', 'h', 's', 'o', 'K', 'k', 'c', 'h',
      'K', 'k', 's', 'o', 'K', 's', 'p', 's',
      'K', 'h', 's', 'o', 'K', 'k', 'c', 'b',
      'K', 's', 'p', 'p', 'K', 's', 'K', 's',
    ],
    drumVol: 0.128,
    drop: {
      leadInst: 'synthbrass',
      counterInst: 'trumpet',
      layerInst: 'choir',
      lead: [
        82, null, 86, 89, 86, null, 82, 79,
        84, null, 88, 91, 88, 86, 84, null,
        86, null, 89, 86, 81, 84, 86, null,
        85, 81, 79, 81, 85, 88, 86, null,
        89, null, 86, 82, 86, 89, 91, 89,
        88, null, 84, 81, 84, 88, 86, null,
        82, 84, 86, 89, 86, 84, 81, 79,
        81, 85, 88, 89, 88, 85, 86, null,
      ],
      bass: [
        46, 58, 46, 58, 46, 58, 50, 58,
        48, 60, 48, 60, 48, 60, 52, 60,
        50, 62, 50, 62, 45, 57, 50, 62,
        45, 57, 45, 57, 49, 52, 57, 61,
        46, 58, 46, 58, 43, 55, 46, 58,
        48, 60, 48, 60, 41, 53, 45, 57,
        46, 58, 46, 58, 43, 55, 43, 55,
        45, 57, 49, 52, 57, 52, 50, 62,
      ],
      counter: [
        74, null, null, 77, 82, null, 77, null,
        76, null, null, 79, 84, null, 79, null,
        77, null, 81, null, 86, null, 81, null,
        76, null, 79, null, 81, 85, 86, null,
        74, null, 77, null, 82, null, 79, null,
        76, null, 79, null, 84, null, 81, null,
        74, 77, 82, null, 79, null, 74, null,
        76, 81, null, 85, 81, 76, 74, null,
      ],
      layer: [
        62, null, null, null, 65, null, null, null,
        64, null, null, null, 67, null, null, null,
        65, null, null, null, 69, null, null, null,
        64, null, 67, null, 69, null, 74, null,
        65, null, null, null, 67, null, null, null,
        67, null, null, null, 69, null, null, null,
        65, null, 67, null, 70, null, null, null,
        69, null, 73, null, 74, null, null, null,
      ],
      drums: [
        'K', 'o', 'c', 'o', 'K', 'k', 's', 'o',
        'K', 'o', 'c', 'b', 'K', 's', 'p', 'o',
        'K', 'o', 'c', 'o', 'K', 'k', 's', 'o',
        'K', 's', 'K', 'c', 'p', 'p', 's', 'o',
        'K', 'o', 'c', 'o', 'K', 'k', 's', 'b',
        'K', 'o', 'c', 'o', 'K', 's', 'p', 'o',
        'K', 'k', 'c', 'o', 'K', 'k', 'c', 'b',
        'K', 's', 'p', 'p', 'K', 's', 'o', 'K',
      ],
    },
  },

  // EL LATIDO ETERNO (Jefe Final Verdadero Secreto) — D minor celestial epic (glockenspiel, cello, synthpad, choir + strings & trumpet)
  boss_true: {
    bpm: 158,
    stepsPerBeat: 2,
    length: 64,
    reverb: 0.34,
    leadWave: 'triangle',
    leadInst: 'glockenspiel',
    leadVol: 0.12,
    lead: [
      86, null, 81, 77, 74, 77, 81, 84,
      82, null, 79, 77, 76, null, 79, 81,
      86, 84, 81, 77, 74, 79, 81, 86,
      88, null, 86, 84, 81, null, null, null,
      89, null, 86, 81, 77, 81, 86, 89,
      88, null, 84, 79, 76, 79, 84, 86,
      86, 82, 79, 77, 74, 77, 82, 86,
      85, null, 81, 79, 81, 85, 86, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'cello',
    bassVol: 0.12,
    bass: [
      50, 50, 57, 62, 50, 50, 57, 62,
      46, 46, 53, 58, 48, 48, 55, 60,
      41, 41, 48, 53, 43, 43, 50, 55,
      45, 45, 52, 57, 45, 52, 57, 61,
      50, 50, 57, 62, 41, 41, 48, 53,
      48, 48, 55, 60, 43, 43, 50, 55,
      46, 46, 53, 58, 43, 43, 50, 55,
      45, 45, 52, 57, 49, 52, 57, 62,
    ],
    arpWave: 'square',
    arpInst: 'synthpad',
    arpVol: 0.052,
    arp: [
      74, 77, 81, 86, 81, 77, 74, 77,
      70, 74, 77, 82, 77, 74, 70, 74,
      72, 76, 79, 84, 79, 76, 72, 76,
      69, 73, 76, 81, 76, 73, 69, 73,
      74, 77, 81, 86, 77, 81, 84, 86,
      72, 76, 79, 84, 74, 79, 82, 84,
      70, 74, 77, 82, 74, 79, 82, 86,
      69, 73, 76, 81, 73, 76, 81, 85,
    ],
    counterInst: 'choir',
    counterVol: 0.068,
    counter: [
      69, null, null, null, 74, null, null, null,
      70, null, null, null, 72, null, null, null,
      69, null, null, null, 71, null, null, null,
      73, null, null, null, 74, null, null, null,
      74, null, null, null, 77, null, null, null,
      76, null, null, null, 74, null, null, null,
      70, null, null, null, 74, null, null, null,
      73, null, 76, null, 74, null, null, null,
    ],
    layerInst: 'strings',
    layerVol: 0.056,
    layer: [
      62, null, null, null, 65, null, null, null,
      62, null, null, null, 64, null, null, null,
      65, null, null, null, 67, null, null, null,
      69, null, null, null, 69, null, null, null,
      65, null, null, null, 69, null, null, null,
      67, null, null, null, 67, null, null, null,
      62, null, null, null, 65, null, null, null,
      64, null, 69, null, 62, null, null, null,
    ],
    drums: [
      'K', 'h', 's', 'k', 'K', 'h', 'c', 'o',
      'K', 'k', 's', 'h', 'k', 's', 'p', 's',
      'K', 'h', 's', 'k', 'K', 'h', 'c', 'o',
      'K', 's', 'K', 's', 'p', 'p', 's', 's',
      'K', 'h', 's', 'k', 'K', 'h', 'c', 'o',
      'K', 'k', 's', 'o', 'K', 's', 'p', 's',
      'K', 'h', 's', 'b', 'K', 'h', 'c', 'o',
      'K', 's', 'K', 's', 'p', 'p', 'K', 's',
    ],
    drumVol: 0.125,
    drop: {
      leadInst: 'trumpet',
      counterInst: 'glockenspiel',
      layerInst: 'strings',
      lead: [
        81, null, 84, 89, 86, null, 84, 81,
        83, null, 86, 91, 88, 86, 83, null,
        82, null, 86, 89, 86, 84, 82, 79,
        81, 84, 85, 88, 86, null, 81, null,
        89, null, 86, 84, 81, 84, 89, 86,
        91, null, 88, 86, 83, 86, 88, null,
        86, 89, 86, 82, 79, 82, 86, 84,
        85, 81, 85, 88, 89, 88, 86, null,
      ],
      bass: [
        41, 53, 41, 53, 48, 53, 41, 53,
        43, 55, 43, 55, 50, 55, 43, 55,
        46, 58, 46, 58, 43, 55, 46, 58,
        45, 57, 45, 57, 49, 52, 57, 61,
        41, 53, 48, 53, 50, 62, 41, 53,
        43, 55, 50, 55, 48, 60, 43, 55,
        46, 58, 46, 58, 43, 55, 48, 60,
        45, 57, 49, 57, 50, 57, 50, 62,
      ],
      counter: [
        77, 81, 84, 89, 84, 81, 77, 84,
        79, 83, 86, 91, 86, 83, 79, 86,
        77, 82, 86, 89, 86, 82, 77, 82,
        76, 81, 85, 88, 85, 81, 76, 81,
        77, 81, 86, 89, 86, 81, 77, 84,
        79, 83, 86, 91, 86, 83, 79, 86,
        74, 79, 82, 86, 82, 79, 74, 82,
        76, 81, 85, 88, 86, 81, 77, null,
      ],
      layer: [
        65, null, null, null, 69, null, null, null,
        67, null, null, null, 71, null, null, null,
        70, null, null, null, 67, null, null, null,
        69, null, 73, null, 74, null, null, null,
        69, null, null, null, 72, null, null, null,
        71, null, null, null, 74, null, null, null,
        70, null, 74, null, 72, null, null, null,
        73, null, 76, null, 74, null, null, null,
      ],
      drums: [
        'K', 'o', 'c', 'o', 'K', 'k', 's', 'o',
        'K', 'o', 'c', 'b', 'K', 's', 'p', 'o',
        'K', 'o', 'c', 'o', 'K', 'k', 's', 'o',
        'K', 's', 'K', 'c', 'p', 'p', 's', 'o',
        'K', 'o', 'c', 'b', 'K', 'k', 's', 'o',
        'K', 'o', 'c', 'o', 'K', 's', 'p', 'o',
        'K', 'k', 'c', 'o', 'K', 'k', 'c', 'b',
        'K', 's', 'p', 'p', 'K', 's', 'o', 'K',
      ],
    },
  },

  ending_pacifist: {
    bpm: 84,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.4,
    leadWave: 'triangle',
    leadInst: 'ocarina',
    leadVol: 0.135,
    lead: [
      74, null, 76, null, 78, null, 81, null,
      83, null, 81, null, 78, null, null, null,
      74, null, 76, null, 78, null, 83, null,
      81, null, null, null, 74, null, null, null,
    ],
    bassWave: 'sine',
    bassInst: 'cello',
    bassVol: 0.115,
    bass: [
      50, null, null, null, 57, null, null, null,
      47, null, null, null, 54, null, null, null,
      43, null, null, null, 50, null, null, null,
      45, null, null, null, 50, null, null, null,
    ],
    arpWave: 'sine',
    arpInst: 'nylon',
    arpVol: 0.062,
    arp: [
      62, 66, 69, 74, 69, 66, 62, 66,
      59, 62, 66, 71, 66, 62, 59, 62,
      55, 59, 62, 67, 62, 59, 55, 59,
      57, 61, 64, 69, 62, 66, 69, 74,
    ],
    counterInst: 'rhodes',
    counterVol: 0.048,
    counter: [
      66, null, null, null, null, null, null, null,
      62, null, null, null, null, null, null, null,
      62, null, null, null, null, null, null, null,
      64, null, null, null, 66, null, null, null,
    ],
  },

  ending_dark: {
    bpm: 64,
    stepsPerBeat: 2,
    length: 16,
    reverb: 0.48,
    leadWave: 'sine',
    leadInst: 'choir',
    leadVol: 0.11,
    lead: [62, null, null, null, 61, null, null, null, 58, null, null, null, 57, null, null, null],
    bassWave: 'triangle',
    bassInst: 'cello',
    bassVol: 0.14,
    bass: [38, null, null, null, null, null, null, null, 37, null, null, null, 33, null, null, null],
    counterInst: 'bell',
    counterVol: 0.052,
    counter: [74, null, null, null, null, null, null, null, 70, null, null, null, 69, null, null, null],
  },

  // Galerías de Sal — echoing steeldrum & kalimba coastal waltz in E minor
  salt: {
    bpm: 98,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.06,
    reverb: 0.36,
    leadWave: 'sine',
    leadInst: 'steeldrum',
    leadVol: 0.12,
    lead: [
      76, null, 79, null, 83, null, 81, 79,
      78, null, 74, null, 76, null, null, null,
      72, null, 76, null, 79, null, 78, 76,
      74, null, 71, null, 71, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'cello',
    bassVol: 0.11,
    bass: [
      40, null, null, null, 47, null, null, null,
      42, null, null, null, 47, null, null, null,
      48, null, null, null, 43, null, null, null,
      47, null, null, null, 40, null, null, null,
    ],
    arpWave: 'triangle',
    arpInst: 'kalimba',
    arpVol: 0.056,
    arp: [
      64, 67, 71, 76, 71, 67, 64, null,
      62, 66, 69, 74, 69, 66, 62, null,
      60, 64, 67, 72, 67, 64, 60, null,
      59, 63, 66, 71, 66, 63, 59, null,
    ],
    drums: [
      'g', null, 'x', null, null, null, 'r', null,
      'g', null, 'x', null, 'b', null, 'x', null,
      'g', null, 'x', null, null, null, 'r', null,
      'g', null, 'b', null, 'g', null, 'x', null,
    ],
    drumVol: 0.06,
  },

  // Senda de Espinas — tense sitar, marimba & acid wandering groove in G minor
  thorns: {
    bpm: 124,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.08,
    reverb: 0.2,
    leadWave: 'square',
    leadInst: 'sitar',
    leadVol: 0.095,
    lead: [
      67, null, 70, 72, 74, null, 70, null,
      73, null, 70, 69, 67, null, null, null,
      63, null, 67, 69, 70, null, 67, null,
      66, null, 69, 72, 74, null, 67, null,
    ],
    bassWave: 'triangle',
    bassInst: 'acid',
    bassVol: 0.11,
    bass: [
      43, null, 50, null, 43, null, 50, null,
      41, null, 48, null, 41, null, 48, null,
      39, null, 46, null, 39, null, 46, null,
      42, null, 50, null, 43, null, 50, null,
    ],
    arpInst: 'marimba',
    arpVol: 0.055,
    arp: [
      null, 55, null, 58, null, 62, null, 58,
      null, 53, null, 57, null, 60, null, 57,
      null, 51, null, 55, null, 58, null, 55,
      null, 54, null, 57, null, 55, null, 58,
    ],
    drums: [
      'k', null, 'x', 'g', 'r', null, 'o', null,
      'k', null, 'x', null, 'c', 'g', 'x', 'r',
      'k', null, 'x', 'g', 'r', null, 'o', null,
      'k', 'g', 'c', null, 'k', 'r', 'x', 'g',
    ],
    drumVol: 0.088,
  },

  // Cámara del Enigma — hypnotic vibraphone, kalimba & rhodes puzzle groove
  puzzle: {
    bpm: 110,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.1,
    reverb: 0.3,
    leadWave: 'triangle',
    leadInst: 'vibraphone',
    leadVol: 0.125,
    lead: [
      79, null, 76, null, 74, null, 79, null,
      81, null, 78, null, 74, null, null, null,
      76, null, 72, null, 71, null, 76, null,
      74, null, 71, null, 67, null, null, null,
    ],
    bassWave: 'sine',
    bassInst: 'rhodes',
    bassVol: 0.115,
    bass: [
      48, null, null, null, 43, null, null, null,
      45, null, null, null, 50, null, null, null,
      40, null, null, null, 47, null, null, null,
      43, null, null, null, 40, null, null, null,
    ],
    arpWave: 'sine',
    arpInst: 'kalimba',
    arpVol: 0.06,
    arp: [
      60, 64, 67, 72, 67, 64, 60, 64,
      62, 66, 69, 74, 69, 66, 62, 66,
      59, 64, 67, 71, 67, 64, 59, 64,
      55, 59, 62, 67, 62, 59, 55, 59,
    ],
    drums: [
      null, null, 'x', null, 'r', null, 'g', null,
      null, null, 'x', null, 'r', null, 'x', 'g',
      null, null, 'x', null, 'r', null, 'g', null,
      'g', null, 'x', 'r', null, 'g', 'x', null,
    ],
    drumVol: 0.065,
  },

  // Secret Boss 1: UMBRA (rapid C minor sitar & synthpad shadow duel!)
  boss_umbra: {
    bpm: 156,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.24,
    leadWave: 'square',
    leadInst: 'sitar',
    leadVol: 0.105,
    lead: [
      72, 75, 79, null, 78, 75, 74, 72,
      71, null, 74, 77, 79, null, 75, 74,
      72, 75, 80, null, 79, 75, 74, 72,
      77, 75, 74, 72, 71, null, 67, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'cello',
    bassVol: 0.125,
    bass: [
      48, 48, 55, 48, 48, 48, 55, 48,
      47, 47, 55, 47, 43, 43, 50, 43,
      44, 44, 51, 44, 44, 44, 51, 44,
      41, 41, 48, 41, 43, 47, 50, 55,
    ],
    arpWave: 'triangle',
    arpInst: 'synthpad',
    arpVol: 0.055,
    arp: [
      60, 63, 67, 72, 67, 63, 60, 63,
      59, 62, 67, 71, 67, 62, 59, 62,
      60, 63, 68, 72, 68, 63, 60, 63,
      55, 59, 62, 67, 62, 59, 55, 59,
    ],
    drums: [
      'K', 'h', 'c', 'k', 'K', 'r', 's', 'o',
      'K', 'h', 'c', 'k', 'k', 's', 's', 'r',
      'K', 'h', 'c', 'k', 'K', 'r', 's', 'o',
      'K', 's', 'K', 'c', 'K', 's', 'K', 's',
    ],
    drumVol: 0.12,
  },

  // Secret Boss 2: VÉLORA (F# minor harpsichord, choir & glockenspiel cathedral duel)
  boss_velora: {
    bpm: 142,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.34,
    leadWave: 'triangle',
    leadInst: 'harpsichord',
    leadVol: 0.108,
    lead: [
      78, null, 81, 85, 86, 85, 81, null,
      80, null, 78, 76, 78, null, 73, null,
      74, null, 78, 81, 83, 81, 78, null,
      80, 78, 76, 73, 78, null, null, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'cello',
    bassVol: 0.12,
    bass: [
      42, 42, 49, 42, 42, 42, 49, 42,
      40, 40, 47, 40, 40, 40, 47, 40,
      38, 38, 45, 38, 38, 38, 45, 38,
      37, 37, 44, 37, 42, 49, 42, null,
    ],
    arpWave: 'sine',
    arpInst: 'glockenspiel',
    arpVol: 0.048,
    arp: [
      66, 69, 73, 78, 73, 69, 66, 69,
      64, 68, 71, 76, 71, 68, 64, 68,
      62, 66, 69, 74, 69, 66, 62, 66,
      61, 65, 68, 73, 68, 65, 61, 65,
    ],
    counterInst: 'choir',
    counterVol: 0.06,
    counter: [
      66, null, null, null, 69, null, null, null,
      68, null, null, null, 64, null, null, null,
      66, null, null, null, 69, null, null, null,
      68, null, 64, null, 66, null, null, null,
    ],
    drums: [
      'K', null, 'x', 'g', 's', null, 'o', 'g',
      'K', 'k', 'x', null, 's', null, 'p', 's',
      'K', null, 'x', 'g', 's', null, 'o', 'g',
      'K', 's', 'k', 'c', 's', 'k', 'p', 's',
    ],
    drumVol: 0.11,
  },

  // Aurelio Final Combo Symphony ("Sinfonía de Ceniza") — trumpet, guitar, piano, choir + cello & synthbrass
  boss_final_combo: {
    bpm: 164,
    stepsPerBeat: 2,
    length: 64,
    reverb: 0.3,
    leadWave: 'square',
    leadInst: 'trumpet',
    leadVol: 0.11,
    lead: [
      86, 84, 81, 77, 81, 84, 86, null,
      88, 86, 84, 81, 79, null, 81, 84,
      89, 86, 82, 77, 82, 86, 89, null,
      88, 86, 84, 81, 85, null, 86, null,
      86, null, 88, 89, 88, 86, 84, 81,
      82, null, 84, 86, 84, 81, 79, null,
      81, 82, 84, 86, 89, 86, 84, 81,
      85, null, 88, 85, 86, null, null, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'guitar',
    bassVol: 0.098,
    bass: [
      50, 50, 62, 50, 50, 50, 62, 50,
      48, 48, 60, 48, 48, 48, 60, 48,
      46, 46, 58, 46, 43, 43, 55, 43,
      45, 45, 57, 45, 49, 49, 61, 50,
      50, 50, 62, 50, 46, 46, 58, 46,
      43, 43, 55, 43, 48, 48, 60, 48,
      46, 46, 58, 46, 45, 45, 57, 45,
      45, 49, 52, 57, 50, 57, 62, null,
    ],
    arpWave: 'triangle',
    arpInst: 'piano',
    arpVol: 0.06,
    arp: [
      62, 69, 74, 77, 74, 69, 62, 69,
      60, 67, 72, 76, 72, 67, 60, 67,
      58, 65, 70, 74, 70, 65, 58, 65,
      57, 64, 69, 73, 69, 64, 57, 64,
      62, 69, 74, 77, 58, 65, 70, 74,
      55, 62, 67, 70, 60, 67, 72, 76,
      58, 65, 70, 74, 57, 64, 69, 73,
      57, 61, 64, 69, 74, 69, 62, null,
    ],
    counterInst: 'choir',
    counterVol: 0.064,
    counter: [
      62, null, null, null, 69, null, null, null,
      67, null, null, null, 64, null, null, null,
      65, null, null, null, 62, null, null, null,
      64, null, null, null, 69, null, 74, null,
      69, null, null, null, 70, null, null, null,
      67, null, null, null, 72, null, null, null,
      70, null, null, null, 69, null, null, null,
      73, null, 76, null, 74, null, null, null,
    ],
    layerInst: 'cello',
    layerVol: 0.068,
    layer: [
      50, null, 57, null, 62, null, 57, null,
      48, null, 55, null, 60, null, 55, null,
      46, null, 53, null, 58, null, 53, null,
      45, null, 52, null, 57, null, 61, null,
      50, null, 57, null, 46, null, 53, null,
      43, null, 50, null, 48, null, 55, null,
      46, null, 53, null, 45, null, 52, null,
      45, null, 52, null, 50, null, 57, null,
    ],
    drums: [
      'K', 'h', 's', 'k', 'K', 'h', 'c', 'o',
      'K', 'k', 's', 'r', 'k', 's', 'p', 's',
      'K', 'h', 's', 'k', 'K', 'h', 'c', 'o',
      'K', 's', 'K', 's', 'p', 's', 'K', 's',
      'K', 'h', 's', 'k', 'K', 'h', 'c', 'o',
      'K', 'k', 's', 'o', 'K', 's', 'p', 's',
      'K', 'h', 's', 'b', 'K', 'k', 'c', 'o',
      'K', 's', 'p', 'p', 'K', 's', 'K', 's',
    ],
    drumVol: 0.132,
    drop: {
      leadInst: 'synthbrass',
      counterInst: 'trumpet',
      layerInst: 'choir',
      lead: [
        82, 86, 89, 86, 82, 79, 82, 86,
        84, 88, 91, 88, 84, 81, 84, 88,
        86, 89, 86, 82, 81, 84, 86, 89,
        88, 85, 81, 85, 88, 89, 86, null,
        89, null, 86, 82, 86, 89, 91, null,
        88, null, 84, 79, 84, 88, 86, null,
        86, 84, 82, 79, 81, 84, 86, 89,
        88, 86, 85, 81, 85, 88, 86, null,
      ],
      bass: [
        46, 58, 46, 58, 46, 58, 50, 58,
        48, 60, 48, 60, 48, 60, 52, 60,
        50, 62, 50, 62, 43, 55, 43, 55,
        45, 57, 45, 57, 49, 52, 57, 61,
        46, 58, 46, 58, 43, 55, 46, 58,
        48, 60, 48, 60, 41, 53, 48, 60,
        43, 55, 46, 58, 45, 57, 50, 62,
        45, 57, 49, 52, 57, 61, 50, 62,
      ],
      counter: [
        74, null, 77, null, 82, null, 79, null,
        76, null, 79, null, 84, null, 81, null,
        77, null, 81, null, 86, null, 82, null,
        81, null, 79, null, 85, null, 86, null,
        74, 77, 82, null, 79, null, 82, null,
        76, 79, 84, null, 81, null, 84, null,
        79, null, 82, null, 81, null, 86, null,
        81, 85, null, 88, 85, 81, 86, null,
      ],
      layer: [
        65, null, null, null, 70, null, null, null,
        67, null, null, null, 72, null, null, null,
        69, null, null, null, 67, null, null, null,
        69, null, 73, null, 74, null, null, null,
        70, null, null, null, 67, null, null, null,
        72, null, null, null, 69, null, null, null,
        67, null, 70, null, 69, null, null, null,
        73, null, 76, null, 74, null, null, null,
      ],
      drums: [
        'K', 'o', 'c', 'o', 'K', 'k', 's', 'o',
        'K', 'o', 'c', 'b', 'K', 's', 'p', 'o',
        'K', 'k', 'c', 'o', 'K', 'k', 's', 'o',
        'K', 's', 'K', 'c', 'p', 'p', 's', 'o',
        'K', 'o', 'c', 'b', 'K', 'k', 's', 'o',
        'K', 'o', 'c', 'o', 'K', 's', 'p', 'o',
        'K', 'k', 'c', 'o', 'K', 'k', 'c', 'b',
        'K', 's', 'p', 'p', 'K', 's', 'o', 'K',
      ],
    },
  },

  // DLC: Ciudadela Dorada (bright royal steeldrum, nylon & trumpet parade)
  dlc_citadel: {
    bpm: 124,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.07,
    reverb: 0.24,
    leadWave: 'triangle',
    leadInst: 'steeldrum',
    leadVol: 0.115,
    lead: [
      74, null, 78, 81, 86, null, 81, null,
      79, null, 78, 76, 74, null, null, null,
      76, null, 79, 83, 88, null, 83, null,
      81, null, 79, 78, 76, null, null, null,
    ],
    bassWave: 'sine',
    bassInst: 'cello',
    bassVol: 0.11,
    bass: [
      50, null, 57, null, 54, null, 57, null,
      47, null, 55, null, 50, null, 57, null,
      48, null, 55, null, 52, null, 55, null,
      45, null, 52, null, 57, null, null, null,
    ],
    arpWave: 'square',
    arpInst: 'nylon',
    arpVol: 0.058,
    arp: [
      62, 66, 69, 74, 69, 66, 62, 66,
      59, 62, 67, 71, 67, 62, 59, 62,
      60, 64, 67, 72, 67, 64, 60, 64,
      57, 61, 64, 69, 64, 61, 57, null,
    ],
    counterInst: 'trumpet',
    counterVol: 0.045,
    counter: [
      62, null, null, null, 66, null, null, null,
      67, null, null, null, 66, null, null, null,
      64, null, null, null, 67, null, null, null,
      69, null, null, null, 64, null, null, null,
    ],
    drums: [
      'k', null, 'x', 'g', 'r', null, 'o', null,
      'k', null, 'g', null, 'c', null, 'x', 'g',
      'k', null, 'x', 'g', 'r', null, 'o', null,
      'k', null, 'g', 'r', 'c', null, 'x', null,
    ],
    drumVol: 0.08,
  },

  // DLC: Invernadero de Seda (airy koto, ocarina & vibraphone silk garden)
  dlc_grove: {
    bpm: 110,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.08,
    reverb: 0.34,
    leadWave: 'sine',
    leadInst: 'koto',
    leadVol: 0.125,
    lead: [
      81, null, 84, null, 83, null, 79, null,
      76, null, null, 79, 81, null, null, null,
      84, null, 88, null, 86, null, 83, null,
      81, null, 79, 76, 74, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'synthpad',
    bassVol: 0.09,
    bass: [
      57, null, null, null, 55, null, null, null,
      52, null, null, null, 57, null, null, null,
      53, null, null, null, 55, null, null, null,
      52, null, null, null, 50, null, null, null,
    ],
    arpWave: 'triangle',
    arpInst: 'vibraphone',
    arpVol: 0.052,
    arp: [
      69, 72, 76, 81, 76, 72, 69, 72,
      67, 71, 74, 79, 74, 71, 67, 71,
      65, 69, 72, 77, 72, 69, 65, 69,
      64, 67, 71, 76, 71, 67, 64, 67,
    ],
    counterInst: 'ocarina',
    counterVol: 0.048,
    counter: [
      null, null, 72, null, null, null, 71, null,
      null, null, 67, null, null, null, 69, null,
      null, null, 76, null, null, null, 74, null,
      null, null, 71, null, 69, null, null, null,
    ],
    drums: [
      null, null, 'x', null, 'g', null, 'x', null,
      null, null, 'x', null, 'r', null, 'x', null,
      null, null, 'x', null, 'g', null, 'x', null,
      'g', null, 'x', null, 'r', null, 'x', null,
    ],
    drumVol: 0.055,
  },

  // DLC: Acueducto de Mármol (echoing kalimba, glockenspiel & cello marble resonance)
  dlc_aqueduct: {
    bpm: 100,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.42,
    leadWave: 'triangle',
    leadInst: 'kalimba',
    leadVol: 0.13,
    lead: [
      76, null, null, 79, 83, null, 79, null,
      74, null, null, 78, 81, null, null, null,
      72, null, null, 76, 79, null, 76, null,
      71, null, 74, null, 76, null, null, null,
    ],
    bassWave: 'sine',
    bassInst: 'cello',
    bassVol: 0.115,
    bass: [
      52, null, 52, null, 59, null, null, null,
      50, null, 50, null, 57, null, null, null,
      48, null, 48, null, 55, null, null, null,
      47, null, 52, null, 52, null, null, null,
    ],
    arpWave: 'sine',
    arpInst: 'glockenspiel',
    arpVol: 0.042,
    arp: [
      88, null, null, 83, null, null, 79, null,
      86, null, null, 81, null, null, 78, null,
      84, null, null, 79, null, null, 76, null,
      83, null, 78, null, 76, null, null, null,
    ],
    drums: [
      null, null, 'b', null, null, null, 'x', null,
      null, null, 'r', null, null, null, 'b', null,
      null, null, 'b', null, null, null, 'x', null,
      null, null, 'r', null, 'b', null, null, null,
    ],
    drumVol: 0.048,
  },

  // DLC Secret Bosses (fast agile koto & acid lightning duel!)
  dlc_boss_secret: {
    bpm: 158,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.2,
    leadWave: 'sawtooth',
    leadInst: 'koto',
    leadVol: 0.125,
    lead: [
      83, 86, 88, 86, 83, 79, 81, 83,
      84, 83, 81, 79, 78, null, 81, null,
      83, 86, 90, 88, 86, 83, 81, 79,
      84, 86, 88, 86, 83, null, 83, null,
    ],
    bassWave: 'square',
    bassInst: 'acid',
    bassVol: 0.105,
    bass: [
      47, 47, 59, 47, 47, 47, 59, 47,
      48, 48, 60, 48, 45, 45, 57, 45,
      47, 47, 59, 47, 43, 43, 55, 43,
      48, 48, 50, 50, 47, 47, 59, 47,
    ],
    arpWave: 'triangle',
    arpInst: 'guitar',
    arpVol: 0.052,
    arp: [
      71, 74, 79, 83, 79, 74, 71, 74,
      72, 76, 81, 84, 81, 76, 72, 76,
      71, 74, 78, 83, 78, 74, 71, 74,
      72, 74, 78, 81, 71, 74, 78, 83,
    ],
    drums: [
      'K', 'h', 'c', 'h', 'K', 'k', 's', 'o',
      'K', 'h', 'c', 'r', 'k', 's', 'o', 's',
      'K', 'h', 'c', 'h', 'K', 'k', 's', 'o',
      'K', 's', 'K', 'c', 'K', 's', 'p', 's',
    ],
    drumVol: 0.12,
  },

  // DLC Final Boss: El Heraldo del Silencio (organ, choir, trumpet, cello + harpsichord & synthbrass!)
  dlc_boss_final: {
    bpm: 168,
    stepsPerBeat: 2,
    length: 64,
    reverb: 0.34,
    leadWave: 'square',
    leadInst: 'trumpet',
    leadVol: 0.11,
    lead: [
      88, 87, 83, 79, 83, 87, 88, null,
      90, 88, 86, 83, 81, null, 83, 86,
      91, 88, 84, 79, 84, 88, 91, null,
      90, 88, 87, 83, 86, null, 88, null,
      88, null, 84, 83, 79, 83, 84, 88,
      86, null, 83, 81, 78, 81, 83, 86,
      84, 86, 88, 91, 88, 86, 83, 79,
      83, 87, 88, 90, 87, null, 88, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'organ',
    bassVol: 0.098,
    bass: [
      52, 52, 64, 52, 52, 52, 64, 52,
      50, 50, 62, 50, 50, 50, 62, 50,
      48, 48, 60, 48, 45, 45, 57, 45,
      47, 47, 59, 47, 51, 51, 63, 52,
      52, 52, 64, 52, 48, 48, 60, 48,
      50, 50, 62, 50, 43, 43, 55, 43,
      48, 48, 60, 48, 45, 45, 57, 45,
      47, 47, 59, 47, 51, 54, 59, 64,
    ],
    arpWave: 'triangle',
    arpInst: 'cello',
    arpVol: 0.074,
    arp: [
      64, 71, 76, 79, 76, 71, 64, 71,
      62, 69, 74, 78, 74, 69, 62, 69,
      60, 67, 72, 76, 72, 67, 60, 67,
      59, 66, 71, 75, 71, 66, 59, 66,
      64, 71, 76, 79, 60, 67, 72, 76,
      62, 69, 74, 78, 55, 62, 67, 71,
      60, 67, 72, 76, 57, 64, 69, 72,
      59, 63, 66, 71, 75, 71, 66, 63,
    ],
    counterInst: 'choir',
    counterVol: 0.072,
    counter: [
      64, null, null, null, 71, null, null, null,
      69, null, null, null, 66, null, null, null,
      67, null, null, null, 64, null, null, null,
      66, null, null, null, 71, null, 76, null,
      71, null, null, null, 72, null, null, null,
      69, null, null, null, 67, null, null, null,
      72, null, null, null, 69, null, null, null,
      71, null, 75, null, 76, null, null, null,
    ],
    layerInst: 'harpsichord',
    layerVol: 0.044,
    layer: [
      76, 79, 83, 79, 76, 71, 76, 79,
      74, 78, 81, 78, 74, 69, 74, 78,
      72, 76, 79, 76, 72, 67, 72, 76,
      71, 75, 78, 75, 71, 66, 71, 75,
      76, 79, 83, 76, 72, 76, 79, 84,
      74, 78, 81, 74, 71, 74, 79, 83,
      72, 76, 79, 84, 69, 72, 76, 81,
      71, 75, 78, 83, 79, 76, 71, null,
    ],
    drums: [
      'K', 'h', 's', 'k', 'K', 'h', 'c', 'o',
      'K', 'k', 's', 'h', 'k', 's', 'p', 's',
      'K', 'h', 's', 'k', 'K', 'h', 'c', 'o',
      'K', 's', 'K', 's', 'p', 'p', 'K', 's',
      'K', 'h', 's', 'k', 'K', 'h', 'c', 'o',
      'K', 'k', 's', 'o', 'K', 's', 'p', 's',
      'K', 'h', 's', 'b', 'K', 'k', 'c', 'o',
      'K', 's', 'p', 'p', 'K', 's', 'K', 's',
    ],
    drumVol: 0.134,
    drop: {
      leadInst: 'synthbrass',
      counterInst: 'trumpet',
      layerInst: 'choir',
      lead: [
        84, 88, 91, 88, 84, 79, 84, 88,
        86, 90, 88, 86, 83, 81, 83, 86,
        88, 91, 88, 84, 83, 79, 83, 88,
        87, 83, 81, 83, 87, 90, 88, null,
        91, null, 88, 84, 88, 91, 88, 84,
        90, null, 86, 83, 86, 90, 86, null,
        88, 86, 84, 81, 83, 86, 88, 91,
        90, 87, 83, 87, 90, 88, 88, null,
      ],
      bass: [
        48, 60, 48, 60, 48, 60, 52, 60,
        50, 62, 50, 62, 50, 62, 54, 62,
        52, 64, 52, 64, 48, 60, 52, 64,
        47, 59, 47, 59, 51, 54, 59, 63,
        48, 60, 52, 60, 45, 57, 48, 60,
        50, 62, 54, 62, 43, 55, 50, 62,
        48, 60, 45, 57, 47, 59, 52, 64,
        47, 59, 51, 59, 52, 59, 52, 64,
      ],
      counter: [
        72, null, 76, null, 84, null, 79, null,
        74, null, 78, null, 86, null, 81, null,
        76, null, 79, null, 88, null, 83, null,
        75, null, 78, null, 87, null, 88, null,
        72, 76, 84, null, 79, null, 84, null,
        74, 78, 86, null, 81, null, 86, null,
        76, null, 84, null, 83, null, 88, null,
        83, 87, null, 90, 87, 83, 88, null,
      ],
      layer: [
        67, null, null, null, 72, null, null, null,
        69, null, null, null, 74, null, null, null,
        71, null, null, null, 76, null, null, null,
        71, null, 75, null, 76, null, null, null,
        72, null, null, null, 69, null, null, null,
        74, null, null, null, 71, null, null, null,
        72, null, 69, null, 71, null, null, null,
        75, null, 78, null, 76, null, null, null,
      ],
      drums: [
        'K', 'o', 'c', 'o', 'K', 'k', 's', 'o',
        'K', 'o', 'c', 'b', 'K', 's', 'p', 'o',
        'K', 'k', 'c', 'o', 'K', 'k', 's', 'o',
        'K', 's', 'K', 'c', 'p', 'p', 's', 'o',
        'K', 'o', 'c', 'b', 'K', 'k', 's', 'o',
        'K', 'o', 'c', 'o', 'K', 's', 'p', 'o',
        'K', 'k', 'c', 'o', 'K', 'k', 'c', 'b',
        'K', 's', 'p', 'p', 'K', 's', 'o', 'K',
      ],
    },
  },

  // --- UNIQUE ENEMY & DLC BOSS THEMES (Undertale-style instrument palette, 100% original compositions) ---

  // Polilla Errante — E minor fluttery kalimba & glockenspiel waltz-bounce
  enemy_moth: {
    bpm: 126,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.08,
    reverb: 0.24,
    leadWave: 'sine',
    leadInst: 'kalimba',
    leadVol: 0.135,
    lead: [
      76, null, 79, 83, 81, null, 79, 76,
      78, null, 74, null, 71, null, null, null,
      76, null, 79, 84, 83, null, 81, 79,
      78, 76, 74, null, 76, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'pizzicato',
    bassVol: 0.125,
    bass: [
      52, null, 59, null, 52, null, 59, null,
      50, null, 57, null, 47, null, 54, null,
      48, null, 55, null, 48, null, 55, null,
      50, null, 54, null, 52, null, 59, null,
    ],
    arpWave: 'triangle',
    arpInst: 'glockenspiel',
    arpVol: 0.042,
    arp: [
      64, 67, 71, 67, 64, 67, 71, 67,
      62, 66, 69, 66, 59, 62, 66, 62,
      60, 64, 67, 64, 60, 64, 67, 64,
      62, 66, 69, 66, 64, 67, 71, 67,
    ],
    drums: [
      'k', null, 'x', 'g', 'r', null, 'x', null,
      'k', null, 'x', null, 'r', 'g', 'x', 'o',
      'k', null, 'x', 'g', 'r', null, 'x', null,
      'k', null, 'g', 'r', 'c', 'x', 'o', null,
    ],
    drumVol: 0.078,
  },

  // Espectro de Tinta — C# minor sneaky accordion & vibraphone groove
  enemy_ink_wraith: {
    bpm: 134,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.1,
    reverb: 0.22,
    leadWave: 'square',
    leadInst: 'accordion',
    leadVol: 0.115,
    lead: [
      61, null, 64, 68, null, 67, 64, null,
      63, null, 60, null, 61, null, 64, 63,
      61, null, 68, 69, null, 68, 66, null,
      64, null, 63, 61, 60, null, 61, null,
    ],
    bassWave: 'triangle',
    bassInst: 'slapbass',
    bassVol: 0.135,
    bass: [
      49, null, 49, null, 45, null, 45, null,
      44, null, 47, null, 49, null, 52, null,
      49, null, 49, null, 42, null, 45, null,
      44, null, 44, 46, 48, null, 49, null,
    ],
    arpWave: 'square',
    arpInst: 'vibraphone',
    arpVol: 0.048,
    arp: [
      73, null, 76, null, 73, null, 71, null,
      72, null, 68, null, 73, null, 76, 75,
      73, null, 78, null, 76, null, 73, null,
      72, null, 68, null, 69, 68, 64, null,
    ],
    counterInst: 'cello',
    counterVol: 0.055,
    counter: [
      56, null, null, null, 57, null, null, null,
      56, null, null, null, 56, null, null, null,
      56, null, null, null, 54, null, null, null,
      52, null, null, null, 51, null, 49, null,
    ],
    drums: [
      'k', null, 'x', 'r', 'c', null, 'o', null,
      'k', 'h', null, 'r', 'c', null, 'g', null,
      'k', null, 'x', 'r', 'c', null, 'o', null,
      'k', 'k', 's', null, 'g', 'p', 'c', null,
    ],
    drumVol: 0.095,
  },

  // Péndulo Roto — G minor syncopated marimba, acid & glockenspiel clockwork
  enemy_pendulum: {
    bpm: 122,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.2,
    leadWave: 'sine',
    leadInst: 'marimba',
    leadVol: 0.135,
    lead: [
      67, null, 70, null, 74, null, 73, null,
      70, null, 69, null, 66, null, 69, null,
      67, null, 74, null, 75, null, 74, null,
      72, null, 70, 69, 67, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'acid',
    bassVol: 0.105,
    bass: [
      43, null, 50, null, 43, null, 50, null,
      46, null, 45, null, 42, null, 50, null,
      43, null, 48, null, 51, null, 50, null,
      48, null, 46, null, 45, null, 43, null,
    ],
    arpWave: 'triangle',
    arpInst: 'glockenspiel',
    arpVol: 0.042,
    arp: [
      55, 62, 58, 62, 55, 62, 58, 62,
      58, 62, 57, 62, 54, 62, 57, 62,
      55, 62, 60, 63, 63, 60, 62, 58,
      60, 58, 57, 54, 55, 58, 62, null,
    ],
    drums: [
      't', 'k', 'r', 'b', 't', 'c', 't', null,
      't', 'k', 'r', 'o', 't', 's', 'b', null,
      't', 'k', 'r', 'b', 't', 'c', 't', 'p',
      't', 'k', 'r', 'k', 't', 'c', 'b', 't',
    ],
    drumVol: 0.092,
  },

  // Escarabajo de Sal — D minor bouncy steeldrum, slapbass & rhodes island-funk
  enemy_salt_beetle: {
    bpm: 138,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.12,
    reverb: 0.18,
    leadWave: 'triangle',
    leadInst: 'steeldrum',
    leadVol: 0.125,
    lead: [
      62, 65, 69, null, 72, null, 69, 65,
      67, null, 65, 64, 62, null, 57, null,
      62, 65, 69, 72, 74, null, 72, 70,
      69, null, 67, 65, 64, 62, 64, null,
    ],
    bassWave: 'triangle',
    bassInst: 'slapbass',
    bassVol: 0.15,
    bass: [
      50, null, 45, 50, null, 50, 48, 45,
      46, null, 46, 53, 45, null, 52, null,
      50, null, 45, 50, 53, null, 52, 50,
      48, null, 46, null, 45, null, 49, null,
    ],
    arpWave: 'square',
    arpInst: 'rhodes',
    arpVol: 0.056,
    arp: [
      74, null, null, 77, null, 76, null, 74,
      70, null, null, 74, null, 72, null, 69,
      74, null, 77, null, 81, null, 79, null,
      77, null, 76, null, 73, null, 76, null,
    ],
    drums: [
      'k', null, 'x', 'g', 'c', null, 'b', 'k',
      'k', null, 'g', null, 'c', 'p', 'o', null,
      'k', null, 'x', 'g', 'c', null, 'b', 'k',
      'k', 'g', 'c', null, 's', 'k', 'b', 'o',
    ],
    drumVol: 0.105,
  },

  // Acechador de Espinas — F minor gritty sitar & acid rock ambush
  enemy_thorn_stalker: {
    bpm: 146,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.18,
    leadWave: 'sawtooth',
    leadInst: 'sitar',
    leadVol: 0.105,
    lead: [
      65, null, 65, 68, 70, null, 68, 65,
      63, null, 65, 68, 67, null, null, null,
      65, null, 72, 71, 72, null, 68, 65,
      63, 65, 67, 68, 67, 65, 64, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'acid',
    bassVol: 0.12,
    bass: [
      41, 41, 48, 41, 44, 44, 48, 44,
      39, 39, 46, 39, 43, 43, 48, 43,
      41, 41, 48, 41, 44, 44, 51, 44,
      39, 39, 41, 41, 43, null, 40, null,
    ],
    counterInst: 'cello',
    counterVol: 0.06,
    counter: [
      53, null, null, null, 56, null, null, null,
      51, null, null, null, 55, null, null, null,
      53, null, null, null, 60, null, null, null,
      55, null, 56, null, 55, null, 52, null,
    ],
    drums: [
      'K', 'h', 'k', 'r', 's', 'h', 'k', 'o',
      'K', 'h', 'p', 'h', 'c', 'h', 'k', 's',
      'K', 'h', 'k', 'r', 's', 'h', 'k', 'o',
      'K', 'k', 's', 'p', 'c', 'k', 's', 's',
    ],
    drumVol: 0.118,
  },

  // Ánima de Campana — B minor ethereal ocarina, glockenspiel & harp
  enemy_bell_wisp: {
    bpm: 116,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.06,
    reverb: 0.36,
    leadWave: 'sine',
    leadInst: 'ocarina',
    leadVol: 0.12,
    lead: [
      71, null, 74, null, 78, null, 76, 74,
      73, null, null, 71, 69, null, null, null,
      71, null, 74, 78, 81, null, 79, 78,
      76, null, 74, 73, 71, null, null, null,
    ],
    bassWave: 'sine',
    bassInst: 'harp',
    bassVol: 0.115,
    bass: [
      47, null, 54, null, 47, null, 54, null,
      45, null, 52, null, 42, null, 49, null,
      43, null, 50, null, 43, null, 50, null,
      45, null, 49, null, 47, null, 54, null,
    ],
    arpWave: 'sine',
    arpInst: 'glockenspiel',
    arpVol: 0.044,
    arp: [
      78, null, null, 83, null, null, 78, null,
      76, null, null, 81, null, null, 76, null,
      79, null, null, 83, null, null, 79, null,
      78, null, 76, null, 74, null, 71, null,
    ],
    drums: [
      'g', null, 'x', null, 'r', null, 'x', null,
      'g', null, 'x', null, 'r', null, 'g', null,
      'g', null, 'x', null, 'r', null, 'x', null,
      'g', null, 'b', null, 'r', null, 'x', null,
    ],
    drumVol: 0.062,
  },

  // --- DLC REGULAR ENEMIES ---

  // Guardia de Mármol — A minor regal trumpet, organ & slapbass march
  enemy_marble_guard: {
    bpm: 130,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.24,
    leadWave: 'sawtooth',
    leadInst: 'trumpet',
    leadVol: 0.105,
    lead: [
      69, null, 69, 72, 76, null, 74, null,
      72, null, 71, null, 69, null, null, null,
      65, null, 69, 72, 74, null, 72, null,
      71, null, 68, null, 69, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'slapbass',
    bassVol: 0.135,
    bass: [
      45, null, 52, null, 45, null, 52, null,
      43, null, 50, null, 45, null, 52, null,
      41, null, 48, null, 41, null, 48, null,
      40, null, 47, null, 45, null, 52, null,
    ],
    counterInst: 'organ',
    counterVol: 0.048,
    counter: [
      60, null, null, null, 64, null, null, null,
      59, null, null, null, 60, null, null, null,
      57, null, null, null, 62, null, null, null,
      59, null, 56, null, 57, null, null, null,
    ],
    drums: [
      'K', null, 'r', null, 'c', null, 'o', 'k',
      'K', null, 'p', null, 's', null, 'r', null,
      'K', null, 'r', null, 'c', null, 'o', 'k',
      'K', 'k', 's', null, 'p', 'p', 'c', null,
    ],
    drumVol: 0.105,
  },

  // Polilla Alba — F# minor luminous koto, rhodes & ocarina dance
  enemy_dawn_moth: {
    bpm: 136,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.08,
    reverb: 0.28,
    leadWave: 'sine',
    leadInst: 'koto',
    leadVol: 0.13,
    lead: [
      78, null, 81, 83, 85, null, 81, null,
      80, null, 78, 76, 78, null, 73, null,
      74, null, 78, 81, 83, null, 81, 78,
      80, null, 76, 73, 78, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'rhodes',
    bassVol: 0.125,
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
      'k', null, 'x', 'g', 'r', null, 'o', null,
      'k', null, 'g', 'x', 'c', null, 'x', null,
      'k', null, 'x', 'g', 'r', null, 'o', null,
      'k', 'g', 'p', null, 'c', null, 'o', 'x',
    ],
    drumVol: 0.082,
  },

  // Tejido Errante — D# minor ethereal harp, synthpad & vibraphone
  enemy_silk_drifter: {
    bpm: 120,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.07,
    reverb: 0.34,
    leadWave: 'triangle',
    leadInst: 'harp',
    leadVol: 0.125,
    lead: [
      75, null, 78, null, 82, null, 80, null,
      78, null, 77, null, 75, null, 70, null,
      71, null, 75, null, 78, null, 77, null,
      75, null, 73, null, 75, null, null, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'synthpad',
    bassVol: 0.095,
    bass: [
      51, null, null, null, 58, null, null, null,
      49, null, null, null, 56, null, null, null,
      47, null, null, null, 54, null, null, null,
      49, null, null, null, 51, null, null, null,
    ],
    arpWave: 'sine',
    arpInst: 'vibraphone',
    arpVol: 0.052,
    arp: [
      82, null, 80, null, 78, null, 75, null,
      77, null, 75, null, 73, null, 70, null,
      78, null, 75, null, 71, null, 75, null,
      77, null, 73, null, 75, null, 82, null,
    ],
    drums: [
      null, null, 'x', null, 'g', null, 'x', null,
      null, null, 'x', null, 'r', null, 'x', null,
      null, null, 'x', null, 'g', null, 'x', null,
      'k', null, 'x', 'r', 'g', null, 'x', null,
    ],
    drumVol: 0.062,
  },

  // Eco de Acueducto — C minor echoing rhodes, marimba & ocarina jazz-groove
  enemy_aqueduct_echo: {
    bpm: 124,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.1,
    reverb: 0.34,
    leadWave: 'triangle',
    leadInst: 'rhodes',
    leadVol: 0.13,
    lead: [
      72, null, 75, null, 79, null, 77, 75,
      74, null, 72, null, 70, null, 67, null,
      68, null, 72, 75, 77, null, 75, null,
      74, null, 70, 72, 74, null, 79, null,
    ],
    bassWave: 'triangle',
    bassInst: 'pizzicato',
    bassVol: 0.13,
    bass: [
      48, null, 55, null, 48, null, 55, null,
      46, null, 53, null, 43, null, 50, null,
      44, null, 51, null, 44, null, 51, null,
      46, null, 50, null, 43, null, 55, null,
    ],
    arpWave: 'sine',
    arpInst: 'marimba',
    arpVol: 0.05,
    arp: [
      84, null, null, null, 79, null, null, null,
      82, null, null, null, 74, null, null, null,
      80, null, null, null, 75, null, null, null,
      79, null, null, 74, 72, null, null, null,
    ],
    counterInst: 'ocarina',
    counterVol: 0.056,
    counter: [
      60, null, null, 63, null, null, 62, null,
      58, null, null, null, 55, null, null, null,
      56, null, null, 60, null, null, 62, null,
      58, null, 55, null, 55, null, 60, null,
    ],
    drums: [
      'k', null, 'g', 'x', 'r', null, 'o', null,
      'k', null, 'g', 'x', 'c', null, 'r', null,
      'k', null, 'g', 'x', 'r', null, 'o', null,
      'k', 'g', 'c', null, 't', 'k', 'r', null,
    ],
    drumVol: 0.085,
  },

  // Caballero Cenizo — E minor gallant rock guitar & trumpet duel
  enemy_ash_knight: {
    bpm: 150,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.2,
    leadWave: 'sawtooth',
    leadInst: 'guitar',
    leadVol: 0.1,
    lead: [
      76, null, 74, 71, 72, null, 71, 69,
      67, null, 71, 74, 76, null, null, null,
      79, null, 78, 76, 74, null, 76, 78,
      79, null, 76, 74, 71, null, 74, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'slapbass',
    bassVol: 0.14,
    bass: [
      40, 40, 47, 40, 48, 48, 52, 48,
      43, 43, 50, 43, 47, 47, 52, 47,
      40, 40, 47, 40, 50, 50, 54, 50,
      48, 48, 50, 50, 47, null, 45, null,
    ],
    counterInst: 'trumpet',
    counterVol: 0.056,
    counter: [
      64, null, null, null, 60, null, null, null,
      59, null, null, null, 64, null, null, null,
      67, null, null, null, 62, null, null, null,
      64, null, 62, null, 59, null, 62, null,
    ],
    drums: [
      'K', 'h', 'k', 'r', 'c', 'h', 'k', 'o',
      'K', 'h', 'k', 'p', 's', 'h', 'p', 's',
      'K', 'h', 'k', 'r', 'c', 'h', 'k', 'o',
      'K', 'k', 's', 'p', 'c', 'k', 's', 's',
    ],
    drumVol: 0.12,
  },

  // --- DLC BOSSES (4 completely distinct dramatic themes) ---

  // Céfiro (Secret Boss) — F# minor blazing koto, guitar & ocarina storm
  boss_cefiro: {
    bpm: 162,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.22,
    leadWave: 'sawtooth',
    leadInst: 'koto',
    leadVol: 0.125,
    lead: [
      78, 81, 80, 78, 76, null, 73, 76,
      78, null, 81, 85, 83, null, 80, null,
      81, 83, 85, 88, 86, null, 85, 81,
      80, 78, 76, 73, 78, null, 81, 80,
    ],
    bassWave: 'triangle',
    bassInst: 'guitar',
    bassVol: 0.095,
    bass: [
      42, 42, 49, 42, 40, 40, 47, 40,
      38, 38, 45, 38, 40, 40, 47, 40,
      42, 42, 49, 42, 45, 45, 52, 45,
      40, 40, 44, 44, 42, 49, 42, null,
    ],
    arpWave: 'sine',
    arpInst: 'ocarina',
    arpVol: 0.056,
    arp: [
      73, 78, 81, 78, 76, 73, 71, 73,
      74, 78, 81, 78, 76, 80, 83, 80,
      73, 78, 81, 85, 81, 78, 76, 73,
      76, 80, 83, 80, 78, 73, 78, null,
    ],
    drums: [
      'K', 'h', 'c', 'h', 'K', 'k', 's', 'o',
      'K', 'h', 'c', 'r', 'k', 'h', 's', 's',
      'K', 'h', 'c', 'h', 'K', 'k', 's', 'o',
      'K', 's', 'K', 'c', 'p', 'p', 's', 's',
    ],
    drumVol: 0.125,
  },

  // Níobe (Secret Boss) — G# minor tragic soaring piano, cello, choir & harp
  boss_niobe: {
    bpm: 134,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.34,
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
    bassInst: 'cello',
    bassVol: 0.12,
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
    counterInst: 'choir',
    counterVol: 0.06,
    counter: [
      68, null, null, null, 71, null, null, null,
      69, null, null, null, 68, null, null, null,
      71, null, null, null, 73, null, null, null,
      75, null, 73, null, 71, null, 68, null,
    ],
    drums: [
      'k', null, 'x', 'g', 's', null, 'o', null,
      'k', null, 'g', null, 's', null, 'r', 'o',
      'k', null, 'x', 'k', 's', null, 'g', null,
      'k', 'k', 's', 'r', 'c', 'p', 's', null,
    ],
    drumVol: 0.1,
  },

  // Sombra Primordial (Secret Final Boss) — C minor abyssal sitar, organ, choir & acid
  boss_primordial: {
    bpm: 150,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.32,
    leadWave: 'square',
    leadInst: 'sitar',
    leadVol: 0.11,
    lead: [
      72, null, 75, 74, 72, null, 67, null,
      68, null, 72, 70, 67, null, 66, null,
      67, null, 72, 75, 79, null, 78, 75,
      74, null, 72, 70, 71, null, 72, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'acid',
    bassVol: 0.11,
    bass: [
      36, 36, 43, 36, 36, 36, 43, 36,
      32, 32, 39, 32, 31, 31, 38, 31,
      36, 36, 43, 36, 39, 39, 46, 39,
      34, 34, 36, 36, 35, 35, 36, null,
    ],
    arpWave: 'sine',
    arpInst: 'organ',
    arpVol: 0.048,
    arp: [
      84, null, 79, null, 87, null, 79, null,
      80, null, 75, null, 79, null, 74, null,
      84, null, 79, null, 87, null, 86, null,
      82, null, 79, null, 83, null, 84, null,
    ],
    counterInst: 'choir',
    counterVol: 0.064,
    counter: [
      60, null, null, null, 63, null, null, null,
      60, null, null, null, 59, null, null, null,
      60, null, null, null, 63, null, null, null,
      62, null, null, null, 59, null, 60, null,
    ],
    drums: [
      'K', 'k', 'c', 'h', 'K', 'h', 's', 'o',
      'K', 'k', 'c', 'h', 'k', 'p', 's', 's',
      'K', 'k', 'c', 'h', 'K', 'h', 's', 'o',
      'K', 's', 'K', 'c', 'p', 's', 'K', 's',
    ],
    drumVol: 0.128,
  },

  // Heraldo del Silencio (DLC Final Boss) — D minor royal trumpet, harpsichord, choir, cello + organ & bell
  boss_heraldo: {
    bpm: 158,
    stepsPerBeat: 2,
    length: 64,
    reverb: 0.32,
    leadWave: 'sawtooth',
    leadInst: 'trumpet',
    leadVol: 0.115,
    lead: [
      74, null, 77, 81, 80, null, 77, 74,
      76, null, 72, 76, 81, null, 79, null,
      82, null, 81, 79, 77, null, 74, 77,
      79, null, 77, 76, 73, null, 74, null,
      86, null, 84, 81, 79, null, 77, 81,
      82, null, 81, 77, 76, null, 79, 81,
      86, 84, 82, 79, 77, 79, 81, 82,
      85, null, 81, 77, 76, 79, 81, null,
    ],
    bassWave: 'square',
    bassInst: 'cello',
    bassVol: 0.125,
    bass: [
      38, 38, 45, 38, 38, 38, 45, 38,
      36, 36, 43, 36, 34, 34, 41, 34,
      34, 34, 41, 34, 38, 38, 45, 38,
      36, 36, 34, 34, 33, 33, 38, null,
      38, 38, 45, 38, 41, 41, 48, 41,
      46, 46, 53, 46, 48, 48, 55, 48,
      46, 46, 53, 46, 43, 43, 50, 43,
      45, 45, 52, 45, 49, 52, 57, 50,
    ],
    arpWave: 'triangle',
    arpInst: 'harpsichord',
    arpVol: 0.056,
    arp: [
      62, 65, 69, 74, 69, 65, 62, 69,
      60, 64, 67, 72, 67, 64, 60, 67,
      58, 62, 65, 70, 65, 62, 58, 65,
      57, 61, 64, 69, 73, 69, 64, 61,
      62, 65, 69, 74, 65, 69, 72, 77,
      58, 62, 65, 70, 60, 64, 67, 72,
      58, 62, 65, 70, 55, 58, 62, 67,
      57, 61, 64, 69, 73, 69, 64, 61,
    ],
    counterInst: 'choir',
    counterVol: 0.068,
    counter: [
      57, null, null, null, 62, null, null, null,
      60, null, null, null, 58, null, null, null,
      58, null, null, null, 62, null, null, null,
      60, null, 58, null, 57, null, 62, null,
      69, null, null, null, 72, null, null, null,
      70, null, null, null, 72, null, null, null,
      70, null, null, null, 67, null, null, null,
      69, null, 73, null, 74, null, null, null,
    ],
    layerInst: 'organ',
    layerVol: 0.048,
    layer: [
      50, null, null, null, 50, null, null, null,
      48, null, null, null, 46, null, null, null,
      46, null, null, null, 50, null, null, null,
      48, null, 46, null, 45, null, 50, null,
      50, null, null, null, 53, null, null, null,
      46, null, null, null, 48, null, null, null,
      46, null, null, null, 43, null, null, null,
      45, null, 49, null, 50, null, null, null,
    ],
    drums: [
      'K', 'h', 's', 'k', 'K', 'h', 'c', 'o',
      'K', 'h', 's', 'k', 'p', 'h', 's', 's',
      'K', 'k', 's', 'h', 'K', 'h', 'c', 'o',
      'K', 's', 'K', 's', 'p', 'p', 'K', 's',
      'K', 'h', 's', 'k', 'K', 'h', 'c', 'o',
      'K', 'k', 's', 'o', 'K', 's', 'p', 's',
      'K', 'h', 's', 'b', 'K', 'k', 'c', 'o',
      'K', 's', 'p', 'p', 'K', 's', 'K', 's',
    ],
    drumVol: 0.134,
    drop: {
      leadInst: 'trumpet',
      counterInst: 'choir',
      layerInst: 'bell',
      lead: [
        82, null, 86, 89, 86, 82, 79, 82,
        84, null, 88, 84, 81, 79, 81, 84,
        81, null, 84, 88, 86, 81, 77, 81,
        86, 84, 82, 79, 85, 81, 86, null,
        89, null, 86, 82, 86, 89, 86, null,
        88, null, 84, 81, 84, 88, 86, null,
        86, 82, 86, 89, 88, 86, 82, 79,
        81, 85, 88, 89, 88, 85, 86, null,
      ],
      bass: [
        46, 58, 46, 58, 46, 58, 50, 58,
        48, 60, 48, 60, 48, 60, 52, 60,
        45, 57, 45, 57, 50, 62, 50, 62,
        43, 55, 43, 55, 45, 57, 49, 61,
        46, 58, 46, 58, 43, 55, 46, 58,
        48, 60, 48, 60, 41, 53, 45, 57,
        46, 58, 43, 55, 45, 57, 50, 62,
        45, 57, 49, 52, 57, 52, 50, 62,
      ],
      counter: [
        65, null, null, null, 70, null, null, null,
        67, null, null, null, 72, null, null, null,
        69, null, null, null, 74, null, null, null,
        67, null, null, null, 73, null, 74, null,
        70, null, null, null, 67, null, null, null,
        72, null, null, null, 69, null, null, null,
        70, null, 67, null, 69, null, null, null,
        73, null, 76, null, 74, null, null, null,
      ],
      layer: [
        74, null, null, null, 77, null, null, null,
        76, null, null, null, 79, null, null, null,
        77, null, null, null, 81, null, null, null,
        79, null, null, null, 85, null, 86, null,
        77, null, null, null, 79, null, null, null,
        79, null, null, null, 81, null, null, null,
        74, null, null, null, 77, null, null, null,
        76, null, null, null, 86, null, null, null,
      ],
      drums: [
        'K', 'o', 'c', 'o', 'K', 'k', 's', 'o',
        'K', 'o', 'c', 'b', 'K', 's', 'p', 'o',
        'K', 'k', 'c', 'o', 'K', 'k', 's', 'o',
        'K', 's', 'K', 'c', 'p', 'p', 's', 'o',
        'K', 'o', 'c', 'b', 'K', 'k', 's', 'o',
        'K', 'o', 'c', 'o', 'K', 's', 'p', 'o',
        'K', 'k', 'c', 'o', 'K', 'k', 'c', 'b',
        'K', 's', 'p', 'p', 'K', 's', 'o', 'K',
      ],
    },
  },

  // === DLC II · EL ARCHIVO DE LAS SOMBRAS ===

  // Catacumbas de Tinta — C minor accordion, cello & kalimba echoes
  dlc2_catacombs: {
    bpm: 108,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.06,
    reverb: 0.38,
    leadWave: 'triangle',
    leadInst: 'accordion',
    leadVol: 0.115,
    lead: [
      60, null, 63, null, 67, null, 66, null,
      63, null, 62, null, 60, null, null, null,
      58, null, 62, null, 65, null, 63, null,
      62, null, 59, null, 60, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'cello',
    bassVol: 0.115,
    bass: [
      36, null, null, null, 43, null, null, null,
      36, null, null, null, 43, null, null, null,
      34, null, null, null, 41, null, null, null,
      31, null, null, null, 36, null, null, null,
    ],
    arpWave: 'sine',
    arpInst: 'kalimba',
    arpVol: 0.056,
    arp: [
      72, null, null, 75, null, null, 79, null,
      72, null, null, 74, null, null, 75, null,
      70, null, null, 74, null, null, 77, null,
      71, null, null, 74, 72, null, null, null,
    ],
    drums: [
      'g', null, 'x', 'r', null, null, 'x', null,
      'g', null, 'x', 'r', null, 'g', 'x', null,
      'g', null, 'x', 'r', null, null, 'x', null,
      'g', null, 'r', null, 'x', 'g', null, null,
    ],
    drumVol: 0.068,
  },

  // Observatorio Roto — F# minor starry vibraphone, synthpad, koto & ocarina
  dlc2_observatory: {
    bpm: 98,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.4,
    leadWave: 'sine',
    leadInst: 'vibraphone',
    leadVol: 0.125,
    lead: [
      78, null, 81, null, 85, null, 83, 81,
      79, null, 78, null, 74, null, null, null,
      76, null, 79, null, 83, null, 81, 79,
      78, null, 76, null, 73, null, null, null,
    ],
    bassWave: 'sine',
    bassInst: 'synthpad',
    bassVol: 0.105,
    bass: [
      42, null, null, null, 49, null, null, null,
      43, null, null, null, 50, null, null, null,
      40, null, null, null, 47, null, null, null,
      37, null, null, null, 44, null, null, null,
    ],
    arpWave: 'triangle',
    arpInst: 'koto',
    arpVol: 0.055,
    arp: [
      54, 57, 61, 66, 61, 57, 54, null,
      55, 59, 62, 67, 62, 59, 55, null,
      52, 55, 59, 64, 59, 55, 52, null,
      49, 53, 56, 61, 56, 53, 49, null,
    ],
    counterInst: 'ocarina',
    counterVol: 0.054,
    counter: [
      66, null, null, null, 69, null, null, null,
      67, null, null, null, 66, null, null, null,
      64, null, null, null, 67, null, null, null,
      66, null, 64, null, 61, null, null, null,
    ],
    drums: [
      null, null, 'x', null, 'r', null, null, null,
      null, null, 'x', null, 'b', null, null, null,
      null, null, 'x', null, 'r', null, null, null,
      null, null, 'x', null, 'r', null, null, null,
    ],
    drumVol: 0.048,
  },

  // Biblioteca del Vacío — E minor rhodes nocturne, cello, nylon & choir
  dlc2_library: {
    bpm: 114,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.09,
    reverb: 0.32,
    leadWave: 'triangle',
    leadInst: 'rhodes',
    leadVol: 0.13,
    lead: [
      64, null, 67, 71, 74, null, 71, 67,
      69, null, 66, 69, 72, null, 71, null,
      67, null, 71, 74, 76, null, 74, 72,
      71, null, 69, 67, 66, null, 64, null,
    ],
    bassWave: 'triangle',
    bassInst: 'cello',
    bassVol: 0.115,
    bass: [
      40, null, null, 47, 40, null, null, 47,
      38, null, null, 45, 38, null, null, 45,
      36, null, null, 43, 36, null, null, 43,
      35, null, null, 42, 35, null, 39, null,
    ],
    arpWave: 'sine',
    arpInst: 'nylon',
    arpVol: 0.06,
    arp: [
      76, null, 71, null, 79, null, 71, null,
      74, null, 69, null, 78, null, 69, null,
      72, null, 67, null, 76, null, 67, null,
      71, null, 66, null, 75, null, 71, null,
    ],
    counterInst: 'choir',
    counterVol: 0.052,
    counter: [
      52, null, null, null, 55, null, null, null,
      54, null, null, null, 57, null, null, null,
      55, null, null, null, 60, null, null, null,
      59, null, null, null, 54, null, 52, null,
    ],
    drums: [
      'k', null, 'x', 'g', null, null, 'r', null,
      'k', null, 'x', 'g', null, null, 'c', null,
      'k', null, 'x', 'g', null, null, 'r', null,
      'k', null, 'g', null, 'c', null, 'x', null,
    ],
    drumVol: 0.068,
  },

  // Sabueso de Tinta — G minor prowling acid, guitar & slapbass
  enemy_ink_hound: {
    bpm: 152,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.07,
    reverb: 0.16,
    leadWave: 'sawtooth',
    leadInst: 'acid',
    leadVol: 0.11,
    lead: [
      67, 67, null, 70, 74, null, 73, 70,
      67, null, 65, 67, 70, null, null, null,
      63, 63, null, 67, 70, null, 69, 67,
      65, null, 62, 65, 67, null, 66, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'slapbass',
    bassVol: 0.125,
    bass: [
      43, null, 43, 46, 50, null, 43, 46,
      43, null, 41, 43, 46, null, 41, null,
      39, null, 39, 43, 46, null, 39, 43,
      38, null, 41, 42, 43, null, 38, null,
    ],
    arpWave: 'triangle',
    arpInst: 'guitar',
    arpVol: 0.054,
    arp: [
      55, null, 58, 62, null, 58, 55, null,
      55, null, 58, 62, null, 61, 58, null,
      51, null, 55, 58, null, 55, 51, null,
      50, null, 54, 57, null, 57, 54, null,
    ],
    drums: [
      'K', null, 'h', 'k', 'c', null, 'o', 'r',
      'K', 'k', 'h', null, 'c', null, 'g', 't',
      'K', null, 'h', 'k', 'c', null, 'o', 'r',
      'K', 's', 'k', 'c', 'p', 't', 's', 'o',
    ],
    drumVol: 0.118,
  },

  // Folio Errante — D minor fluttering koto, marimba & ocarina
  enemy_page_wisp: {
    bpm: 134,
    stepsPerBeat: 2,
    length: 32,
    swing: 0.09,
    reverb: 0.24,
    leadWave: 'sine',
    leadInst: 'koto',
    leadVol: 0.13,
    lead: [
      74, 77, 81, null, 79, 77, 76, null,
      74, 72, 74, 76, 77, null, null, null,
      79, 81, 82, null, 81, 79, 77, null,
      76, 74, 73, 76, 74, null, null, null,
    ],
    bassWave: 'triangle',
    bassInst: 'pizzicato',
    bassVol: 0.11,
    bass: [
      50, null, 57, null, 50, null, 57, null,
      48, null, 55, null, 48, null, 55, null,
      46, null, 53, null, 46, null, 53, null,
      45, null, 52, null, 45, null, 50, null,
    ],
    arpWave: 'triangle',
    arpInst: 'marimba',
    arpVol: 0.058,
    arp: [
      62, 65, 69, 74, 69, 65, 62, 65,
      60, 64, 67, 72, 67, 64, 60, 64,
      58, 62, 65, 70, 65, 62, 58, 62,
      57, 61, 64, 69, 64, 61, 57, 61,
    ],
    counterInst: 'ocarina',
    counterVol: 0.052,
    counter: [
      86, null, null, 81, null, null, 84, null,
      81, null, null, 79, null, null, 81, null,
      82, null, null, 79, null, null, 77, null,
      76, null, 73, null, 74, null, null, null,
    ],
    drums: [
      'g', null, 'x', 'b', 'r', null, 'x', null,
      'g', null, 'x', 'g', 'r', null, 'x', 'o',
      'g', null, 'x', 'b', 'r', null, 'x', null,
      'p', null, 'g', 'r', 'c', 'x', 'b', null,
    ],
    drumVol: 0.082,
  },

  // Reflejo Partido — B minor glassy vibraphone, synthpad & harpsichord mirror
  enemy_mirror_shade: {
    bpm: 144,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.28,
    leadWave: 'sine',
    leadInst: 'vibraphone',
    leadVol: 0.13,
    lead: [
      71, null, 74, 78, 79, null, 78, 74,
      73, null, 71, 69, 71, null, null, null,
      76, null, 78, 81, 83, null, 81, 78,
      79, null, 78, 76, 73, null, 74, null,
    ],
    bassWave: 'sine',
    bassInst: 'synthpad',
    bassVol: 0.105,
    bass: [
      35, null, 42, null, 35, null, 42, null,
      37, null, 44, null, 37, null, 44, null,
      40, null, 47, null, 40, null, 47, null,
      42, null, 37, null, 35, null, 42, null,
    ],
    arpWave: 'triangle',
    arpInst: 'harpsichord',
    arpVol: 0.052,
    arp: [
      59, 62, 66, 71, 66, 62, 59, 66,
      61, 64, 68, 73, 68, 64, 61, 68,
      64, 67, 71, 76, 71, 67, 64, 71,
      66, 70, 73, 78, 73, 70, 66, 73,
    ],
    counterInst: 'glockenspiel',
    counterVol: 0.04,
    counter: [
      null, 71, null, 74, null, 79, null, 78,
      null, 73, null, 71, null, 69, null, 71,
      null, 76, null, 78, null, 83, null, 81,
      null, 79, null, 78, null, 73, null, 71,
    ],
    drums: [
      'k', null, 'h', 'b', 'c', null, 'o', null,
      'k', null, 'h', 'r', 'c', null, 'b', 't',
      'k', null, 'h', 'b', 'c', null, 'o', null,
      'k', 'p', 'c', 'h', 'p', 's', 'b', 'o',
    ],
    drumVol: 0.1,
  },

  // Pluma de Ébano — C# minor disciplined trumpet, harpsichord & slapbass march
  enemy_quill_knight: {
    bpm: 148,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.22,
    leadWave: 'sawtooth',
    leadInst: 'trumpet',
    leadVol: 0.11,
    lead: [
      61, null, 64, 68, 73, null, 71, 68,
      69, null, 68, 64, 66, null, null, null,
      68, null, 71, 73, 76, null, 75, 73,
      71, null, 69, 68, 64, null, 61, null,
    ],
    bassWave: 'square',
    bassInst: 'slapbass',
    bassVol: 0.135,
    bass: [
      37, 37, 44, 37, 37, 37, 44, 37,
      33, 33, 40, 33, 35, 35, 42, 35,
      32, 32, 39, 32, 37, 37, 44, 37,
      35, 35, 33, 33, 32, 32, 37, null,
    ],
    arpWave: 'triangle',
    arpInst: 'harpsichord',
    arpVol: 0.056,
    arp: [
      61, 64, 68, 64, 61, 64, 68, 64,
      57, 61, 64, 61, 59, 63, 66, 63,
      56, 59, 63, 59, 61, 64, 68, 64,
      59, 63, 66, 63, 60, 64, 68, 64,
    ],
    drums: [
      'K', 'h', 'c', 'r', 'K', 'k', 's', 'o',
      'K', 'h', 'c', 'h', 'k', 'p', 's', 's',
      'K', 'h', 'c', 'r', 'K', 'k', 's', 'o',
      'K', 's', 'K', 'c', 'p', 'p', 's', 's',
    ],
    drumVol: 0.122,
  },

  // Vélox (DLC II Secret Boss) — A minor 174 BPM acid, guitar & steeldrum storm
  boss_velox: {
    bpm: 174,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.18,
    leadWave: 'square',
    leadInst: 'acid',
    leadVol: 0.115,
    lead: [
      69, 72, 76, 81, 80, 76, 72, 76,
      79, 76, 74, 72, 71, 74, 76, null,
      81, 83, 84, 81, 79, 76, 74, 76,
      77, 76, 74, 72, 71, 68, 69, null,
    ],
    bassWave: 'sawtooth',
    bassInst: 'slapbass',
    bassVol: 0.125,
    bass: [
      45, 45, 52, 45, 45, 52, 45, 52,
      43, 43, 50, 43, 41, 41, 48, 41,
      41, 41, 48, 41, 45, 45, 52, 45,
      38, 38, 40, 40, 44, 40, 45, null,
    ],
    arpWave: 'sine',
    arpInst: 'steeldrum',
    arpVol: 0.056,
    arp: [
      81, null, 76, null, 84, null, 76, null,
      79, null, 74, null, 81, null, 72, null,
      81, null, 77, null, 84, null, 76, null,
      77, null, 74, null, 76, null, 81, null,
    ],
    counterInst: 'guitar',
    counterVol: 0.06,
    counter: [
      57, null, 60, null, 64, null, 60, null,
      55, null, 59, null, 62, null, 57, null,
      53, null, 57, null, 60, null, 55, null,
      50, null, 52, null, 56, null, 57, null,
    ],
    drums: [
      'K', 'h', 'c', 'k', 'K', 'h', 's', 'b',
      'K', 'k', 'c', 'o', 'k', 'p', 's', 's',
      'K', 'h', 'c', 'k', 'K', 'h', 's', 'b',
      'K', 's', 'K', 'c', 'p', 'b', 'K', 's',
    ],
    drumVol: 0.132,
  },

  // Astrea (DLC II Secret Boss) — F minor celestial koto, choir, glockenspiel & synthpad
  boss_astrea: {
    bpm: 146,
    stepsPerBeat: 2,
    length: 32,
    reverb: 0.34,
    leadWave: 'sine',
    leadInst: 'koto',
    leadVol: 0.13,
    lead: [
      77, null, 80, 84, 83, null, 80, 77,
      75, null, 77, 80, 82, null, 80, null,
      84, null, 85, 84, 82, null, 80, 77,
      79, null, 77, 75, 76, null, 77, null,
    ],
    bassWave: 'sine',
    bassInst: 'synthpad',
    bassVol: 0.11,
    bass: [
      41, null, 48, 41, 41, null, 48, 41,
      39, null, 46, 39, 39, null, 46, 39,
      37, null, 44, 37, 36, null, 43, 36,
      34, null, 41, 34, 36, null, 41, null,
    ],
    arpWave: 'triangle',
    arpInst: 'glockenspiel',
    arpVol: 0.044,
    arp: [
      65, 68, 72, 77, 72, 68, 65, 72,
      63, 67, 70, 75, 70, 67, 63, 70,
      61, 65, 68, 73, 68, 65, 60, 67,
      61, 65, 70, 73, 64, 67, 72, 76,
    ],
    counterInst: 'choir',
    counterVol: 0.062,
    counter: [
      65, null, null, null, 72, null, null, null,
      70, null, null, null, 68, null, null, null,
      73, null, null, null, 72, null, null, null,
      70, null, 68, null, 67, null, 65, null,
    ],
    drums: [
      'k', null, 'x', 'g', 'c', null, 'o', 'r',
      'k', null, 'x', 'g', 'c', 'p', 'o', null,
      'K', 'k', 'x', 'g', 'c', null, 'o', 'r',
      'k', 'g', 's', 'r', 'p', 'p', 'c', 'o',
    ],
    drumVol: 0.115,
  },

  // Archivista Nulo (DLC II Final Boss) — E minor grand accordion, piano, cello, trumpet + choir & glockenspiel
  boss_archivista: {
    bpm: 162,
    stepsPerBeat: 2,
    length: 64,
    reverb: 0.34,
    leadWave: 'triangle',
    leadInst: 'accordion',
    leadVol: 0.125,
    lead: [
      76, null, 79, 83, 82, null, 79, 76,
      78, null, 74, 78, 83, null, 81, null,
      84, null, 83, 81, 79, null, 76, 79,
      81, null, 79, 78, 75, null, 76, null,
      88, null, 86, 83, 81, null, 79, 83,
      84, null, 83, 79, 78, null, 81, 83,
      88, 86, 84, 81, 79, 81, 83, 84,
      87, null, 83, 79, 78, 81, 83, null,
    ],
    bassWave: 'square',
    bassInst: 'cello',
    bassVol: 0.125,
    bass: [
      40, 40, 47, 40, 40, 40, 47, 40,
      38, 38, 45, 38, 36, 36, 43, 36,
      36, 36, 43, 36, 40, 40, 47, 40,
      38, 38, 36, 36, 35, 35, 40, null,
      40, 40, 47, 40, 43, 43, 50, 43,
      48, 48, 55, 48, 50, 50, 57, 50,
      48, 48, 55, 48, 45, 45, 52, 45,
      47, 47, 54, 47, 51, 54, 59, 52,
    ],
    arpWave: 'sine',
    arpInst: 'piano',
    arpVol: 0.06,
    arp: [
      64, 67, 71, 76, 71, 67, 64, 71,
      62, 66, 69, 74, 69, 66, 62, 69,
      60, 64, 67, 72, 67, 64, 60, 67,
      59, 63, 66, 71, 75, 71, 66, 63,
      64, 67, 71, 76, 67, 71, 74, 79,
      60, 64, 67, 72, 62, 66, 69, 74,
      60, 64, 67, 72, 57, 60, 64, 69,
      59, 63, 66, 71, 75, 71, 66, 63,
    ],
    counterInst: 'trumpet',
    counterVol: 0.062,
    counter: [
      59, null, null, null, 64, null, null, null,
      62, null, null, null, 60, null, null, null,
      60, null, null, null, 64, null, null, null,
      62, null, 60, null, 59, null, 64, null,
      71, null, null, null, 74, null, null, null,
      72, null, null, null, 74, null, null, null,
      72, null, null, null, 69, null, null, null,
      71, null, 75, null, 76, null, null, null,
    ],
    layerInst: 'choir',
    layerVol: 0.06,
    layer: [
      64, null, null, null, 67, null, null, null,
      66, null, null, null, 64, null, null, null,
      64, null, null, null, 67, null, null, null,
      66, null, 64, null, 63, null, 64, null,
      71, null, null, null, 74, null, null, null,
      72, null, null, null, 74, null, null, null,
      72, null, null, null, 69, null, null, null,
      71, null, 75, null, 76, null, null, null,
    ],
    drums: [
      'K', 'h', 's', 'k', 'K', 'h', 'c', 'o',
      'K', 'h', 's', 'k', 'p', 'h', 's', 's',
      'K', 'k', 's', 'h', 'K', 'h', 'c', 'o',
      'K', 's', 'K', 's', 'p', 'p', 'K', 's',
      'K', 'h', 's', 'k', 'K', 'h', 'c', 'o',
      'K', 'k', 's', 'o', 'K', 's', 'p', 's',
      'K', 'h', 's', 'b', 'K', 'k', 'c', 'o',
      'K', 's', 'p', 'p', 'K', 's', 'K', 's',
    ],
    drumVol: 0.136,
    drop: {
      leadInst: 'accordion',
      counterInst: 'trumpet',
      layerInst: 'glockenspiel',
      lead: [
        84, null, 88, 91, 88, 84, 81, 84,
        86, null, 90, 86, 83, 81, 83, 86,
        83, null, 86, 91, 88, 83, 79, 83,
        88, 86, 84, 81, 87, 83, 88, null,
        91, null, 88, 84, 88, 91, 88, null,
        90, null, 86, 83, 86, 90, 88, null,
        88, 84, 88, 91, 90, 88, 84, 81,
        83, 87, 90, 91, 90, 87, 88, null,
      ],
      bass: [
        48, 60, 48, 60, 48, 60, 52, 60,
        50, 62, 50, 62, 50, 62, 54, 62,
        43, 55, 43, 55, 50, 62, 50, 62,
        47, 59, 47, 59, 51, 54, 59, 63,
        48, 60, 48, 60, 45, 57, 48, 60,
        50, 62, 50, 62, 43, 55, 47, 59,
        48, 60, 45, 57, 47, 59, 52, 64,
        47, 59, 51, 54, 59, 54, 52, 64,
      ],
      counter: [
        72, null, 76, null, 84, null, 79, null,
        74, null, 78, null, 86, null, 81, null,
        71, null, 74, null, 79, null, 83, null,
        75, null, 78, null, 83, null, 88, null,
        72, 76, 84, null, 81, null, 84, null,
        74, 78, 86, null, 83, null, 86, null,
        76, null, 84, null, 83, null, 88, null,
        83, 87, null, 90, 87, 83, 88, null,
      ],
      layer: [
        76, 79, 84, 88, 84, 79, 76, 84,
        78, 81, 86, 90, 86, 81, 78, 86,
        74, 79, 83, 86, 83, 79, 74, 83,
        75, 78, 83, 87, 83, 78, 75, 83,
        76, 79, 84, 88, 81, 84, 88, 91,
        78, 81, 86, 90, 79, 83, 86, 90,
        76, 81, 84, 88, 79, 83, 86, 88,
        75, 78, 83, 87, 88, 83, 79, null,
      ],
      drums: [
        'K', 'o', 'c', 'o', 'K', 'k', 's', 'o',
        'K', 'o', 'c', 'b', 'K', 's', 'p', 'o',
        'K', 'k', 'c', 'o', 'K', 'k', 's', 'o',
        'K', 's', 'K', 'c', 'p', 'p', 's', 'o',
        'K', 'o', 'c', 'b', 'K', 'k', 's', 'o',
        'K', 'o', 'c', 'o', 'K', 's', 'p', 'o',
        'K', 'k', 'c', 'o', 'K', 'k', 'c', 'b',
        'K', 's', 'p', 'p', 'K', 's', 'o', 'K',
      ],
    },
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
  private reverbSend: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private currentTrack: TrackId = 'none';
  private stepIndex = 0;
  private displayStep = 0;
  private nextStepTime = 0;
  private stepTimes: { step: number; time: number }[] = [];
  private timer: number | null = null;
  private muted = false;
  private voiceCooldown = 0;
  private activeRiserSrc: AudioBufferSourceNode | null = null;
  private activeRiserGain: GainNode | null = null;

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
      this.musicGain.gain.value = 1.12;
      this.musicGain.connect(this.masterGain);

      // Lightweight dual-tap warm echo/reverb bus for spatial depth
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.2;
      const d1 = this.ctx.createDelay(0.5);
      const d2 = this.ctx.createDelay(0.5);
      d1.delayTime.value = 0.138;
      d2.delayTime.value = 0.227;
      const fb1 = this.ctx.createGain();
      const fb2 = this.ctx.createGain();
      fb1.gain.value = 0.28;
      fb2.gain.value = 0.24;
      const lp1 = this.ctx.createBiquadFilter();
      const lp2 = this.ctx.createBiquadFilter();
      lp1.type = 'lowpass';
      lp2.type = 'lowpass';
      lp1.frequency.value = 2600;
      lp2.frequency.value = 1950;
      const revReturn = this.ctx.createGain();
      revReturn.gain.value = 0.55;

      this.musicGain.connect(this.reverbSend);
      this.reverbSend.connect(d1);
      this.reverbSend.connect(d2);
      d1.connect(lp1); lp1.connect(fb1); fb1.connect(d1); lp1.connect(revReturn);
      d2.connect(lp2); lp2.connect(fb2); fb2.connect(d2); lp2.connect(revReturn);
      revReturn.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.9;
      this.sfxGain.connect(this.masterGain);

      // Build reusable noise buffer for drums/slashes/breath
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

  private stopActiveRiser(): void {
    if (this.activeRiserGain && this.ctx) {
      try {
        this.activeRiserGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.activeRiserGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      } catch {
        // Ignore already-ended node
      }
    }
    if (this.activeRiserSrc) {
      try {
        this.activeRiserSrc.stop();
      } catch {
        // Ignore already-stopped node
      }
      this.activeRiserSrc = null;
    }
    this.activeRiserGain = null;
  }

  public playTrack(track: TrackId): void {
    if (track === this.currentTrack) return;
    this.currentTrack = track;
    this.stepIndex = 0;
    this.displayStep = 0;
    this.nextStepTime = 0;
    this.stepTimes = [];
    this.stopActiveRiser();
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    if (track === 'none') return;

    const pattern = TRACKS[track];
    const timing = getTrackTiming(track);
    const {
      baseLen,
      baseStepMs,
      swing,
      baseReverb,
      isDarkEnding,
      isHighEnergy,
      isLongSource,
      introLen,
      grooveLen,
      buildLen,
      dropLen,
      encoreLen,
      cycleLen,
    } = timing;

    const rootBass = pattern.bass.find((n): n is number => n !== null && n !== undefined) ?? 42;
    const firstLead = pattern.lead.find((n): n is number => n !== null && n !== undefined) ?? 69;
    const trackScale = extractScale(pattern);
    const hasCustomDrop = Boolean(pattern.drop);
    const dropDriveDrums: DrumHit[] = [
      'K', 'o', 'c', 'o', 'K', 'h', 's', 'o',
      'K', 'o', 'c', 'b', 'K', 'k', 's', 'o',
    ];

    const playVoiceNote = (
      midi: number,
      inst: InstrumentId | undefined,
      wave: OscillatorType,
      vol: number,
      dur: number,
      when: number
    ) => {
      if (!this.musicGain) return;
      if (inst) {
        this.playInstrument(midiToHz(midi), inst, vol, dur, when, this.musicGain);
      } else {
        this.playTone(midiToHz(midi), wave, vol, dur, when, this.musicGain);
      }
    };

    const playDrumHit = (d: DrumHit, dv: number, when: number, highConga: boolean) => {
      if (d === 'k') this.playKick(dv, when, false);
      else if (d === 'K') this.playKick(dv * 1.18, when, true);
      else if (d === 's') this.playSnare(dv * 0.78, when);
      else if (d === 'c') this.playClap(dv * 0.75, when);
      else if (d === 'h') this.playHat(dv * 0.44, when, false);
      else if (d === 'o') this.playHat(dv * 0.56, when, true);
      else if (d === 'r') this.playRim(dv * 0.65, when);
      else if (d === 'g') this.playConga(dv * 0.82, when, highConga);
      else if (d === 'x') this.playShaker(dv * 0.4, when);
      else if (d === 't') this.playClockTick(dv * 0.7, when);
      else if (d === 'p') this.playTom(dv * 0.95, when);
      else if (d === 'b') this.playCowbell(dv * 0.5, when);
    };

    if (this.reverbSend && this.ctx) {
      this.reverbSend.gain.setTargetAtTime(baseReverb, this.ctx.currentTime, 0.08);
    }

    const scheduleStep = (expectedTrack: TrackId, when: number): number => {
      if (this.currentTrack !== expectedTrack) return baseStepMs / 1000;
      const curStep = this.stepIndex;
      const cyclePos = curStep % cycleLen;
      const isEven = cyclePos % 2 === 0;
      const stepSec = (isEven ? baseStepMs * (1 + swing) : baseStepMs * (1 - swing)) / 1000;
      const durSec = baseStepMs / 1000;

      // Determine song section
      let phase: 'intro' | 'groove' | 'build' | 'drop' | 'encore' = 'intro';
      let localPos = cyclePos;
      if (isDarkEnding) {
        phase = 'intro';
        localPos = cyclePos % baseLen;
      } else if (cyclePos < introLen) {
        phase = 'intro';
        localPos = cyclePos;
      } else if (cyclePos < introLen + grooveLen) {
        phase = 'groove';
        localPos = cyclePos - introLen;
      } else if (cyclePos < introLen + grooveLen + buildLen) {
        phase = 'build';
        localPos = cyclePos - introLen - grooveLen;
      } else if (cyclePos < introLen + grooveLen + buildLen + dropLen) {
        phase = 'drop';
        localPos = cyclePos - introLen - grooveLen - buildLen;
      } else {
        phase = 'encore';
        localPos = cyclePos - introLen - grooveLen - buildLen - dropLen;
      }

      const idx =
        phase === 'encore'
          ? (32 + localPos) % baseLen
          : localPos % baseLen;
      const accent = idx % 8 === 0 ? 1.12 : idx % 4 === 0 ? 1.04 : isEven ? 0.96 : 0.88;

      if (this.ctx && this.ctx.state === 'running' && this.musicGain && !this.muted) {
        const now = when;

        if (phase === 'build' && isHighEnergy) {
          // Pre-drop riser sweep starts at step 0 and ends right at the silence break at step 12
          if (localPos === 0) {
            if (this.reverbSend) {
              this.reverbSend.gain.setTargetAtTime(Math.min(0.55, baseReverb + 0.14), now, 0.25);
            }
            this.playRiser(durSec * 12, now, isHighEnergy);
          }

          if (localPos < 12) {
            const ramp = localPos / 11;
            const pulseVol = isHighEnergy ? 1.0 : 0.65;

            // Driving pedal root bass rising in intensity
            if (isHighEnergy) {
              if (localPos >= 8 || localPos % 2 === 0) {
                playVoiceNote(
                  rootBass,
                  pattern.bassInst,
                  pattern.bassWave,
                  pattern.bassVol * (0.78 + ramp * 0.42),
                  durSec * (localPos >= 8 ? 0.85 : 1.35),
                  now
                );
              }
            } else if (localPos % 4 === 0) {
              playVoiceNote(
                rootBass,
                pattern.bassInst,
                pattern.bassWave,
                pattern.bassVol * (0.7 + ramp * 0.25),
                durSec * 2.8,
                now
              );
            }

            // Ascending melody/arp tease
            const teaseOffsets = [0, 2, 3, 5, 7, 8, 10, 12];
            if (pattern.arp && pattern.arpVol && localPos % 2 === 0) {
              const baseArp = pattern.arp[localPos % baseLen] ?? firstLead;
              const lift = localPos >= 8 ? 5 : localPos >= 4 ? 2 : 0;
              playVoiceNote(
                Math.min(90, baseArp + lift),
                pattern.arpInst,
                pattern.arpWave ?? 'triangle',
                pattern.arpVol * (0.85 + ramp * 0.45),
                durSec * 0.9,
                now
              );
            } else if (localPos % 2 === 0) {
              const stepIdx = Math.min(teaseOffsets.length - 1, Math.floor(localPos / 2));
              playVoiceNote(
                Math.min(88, firstLead + teaseOffsets[stepIdx]),
                pattern.leadInst,
                pattern.leadWave,
                pattern.leadVol * (0.58 + ramp * 0.3),
                durSec * 1.1,
                now
              );
            }

            // High-energy accelerating snare/tom roll vs gentle exploration pulse
            if (pattern.drumVol) {
              const dv = pattern.drumVol * pulseVol * (0.72 + ramp * 0.52);
              if (isHighEnergy) {
                if (localPos < 4 && localPos % 2 === 0) {
                  playDrumHit(localPos === 0 ? 'K' : 's', dv, now, true);
                } else if (localPos >= 4 && localPos < 8) {
                  playDrumHit(localPos % 2 === 0 ? 's' : 'p', dv, now, localPos % 4 === 0);
                } else if (localPos >= 8) {
                  playDrumHit(localPos === 11 ? 'p' : 's', dv * 1.08, now, true);
                  // 16th-note double roll on the final 2 beats before silence!
                  if (localPos >= 10) {
                    playDrumHit('s', dv * 0.92, now + durSec * 0.5, false);
                  }
                }
              } else if (localPos % 2 === 0) {
                playDrumHit(localPos >= 8 ? 'g' : 'r', dv * 0.72, now, localPos >= 6);
              }
            }
          } else if (localPos === 12) {
            // Iconic abrupt pre-drop stop! (riser envelope ends cleanly right here via durSec * 12)
          } else if (localPos === 14) {
            // Crisp pickup hit right before the drop slams in!
            const dv = (pattern.drumVol ?? 0.11) * (isHighEnergy ? 1.18 : 0.68);
            if (isHighEnergy) {
              this.playClap(dv * 0.95, now);
              this.playCowbell(dv * 0.52, now);
            } else {
              this.playRim(dv * 0.75, now);
            }
          }
        } else {
          // Normal musical sections: intro, groove, calm bridge, drop, encore
          const isCalmBridge = phase === 'build' && !isHighEnergy;
          const isDropPeak = phase === 'drop' || phase === 'encore';
          const isSecondDropHalf = phase === 'drop' && localPos >= baseLen;
          const useDropSection = isDropPeak && isHighEnergy;

          // On the Drop, switch to the hand-composed drop section; on final boss Encore, reprise the main theme at full power!
          const isFinalReprise = phase === 'encore' && encoreLen >= 64;
          const dropData = useDropSection && !isFinalReprise ? pattern.drop : undefined;
          const effIdx =
            useDropSection && !hasCustomDrop
              ? (idx + Math.floor(baseLen / 2)) % baseLen
              : idx;

          if (phase === 'drop' && localPos === 0 && isHighEnergy) {
            // BOOM! Massive drop impact on battle/boss tracks only
            if (this.reverbSend) {
              this.reverbSend.gain.setTargetAtTime(Math.min(0.55, baseReverb + 0.08), now, 0.08);
            }
            this.playDropImpact(now, true);
          } else if ((phase === 'intro' || isCalmBridge) && localPos === 0 && this.reverbSend) {
            this.reverbSend.gain.setTargetAtTime(baseReverb, now, 0.15);
          }

          // Lead voice: custom drop melody OR lifted diatonic chorus harmony on high-energy Drops!
          const leadInst = dropData?.leadInst ?? pattern.leadInst;
          const rawLead = (dropData?.lead ?? pattern.lead)[effIdx];
          if (rawLead !== null && rawLead !== undefined) {
            const leadNote =
              useDropSection && !hasCustomDrop && isSecondDropHalf
                ? shiftInScale(rawLead, trackScale, 2)
                : rawLead;
            const leadBoost = isDropPeak ? 1.12 : phase === 'groove' ? 1.03 : 0.96;
            playVoiceNote(
              leadNote,
              leadInst,
              pattern.leadWave,
              pattern.leadVol * accent * leadBoost,
              durSec * (isDropPeak ? 1.62 : 1.48),
              now
            );
            if (useDropSection && !isDarkEnding) {
              // Add an unmistakable in-key 3rd harmony on non-custom drops, plus octave power!
              const secondVoice =
                !hasCustomDrop && !isSecondDropHalf
                  ? shiftInScale(leadNote, trackScale, 2)
                  : leadNote < 78
                    ? leadNote + 12
                    : leadNote - 12;
              playVoiceNote(
                secondVoice,
                leadInst,
                pattern.leadWave,
                pattern.leadVol * accent * 0.44,
                durSec * 1.45,
                now
              );
            }
          }

          // Bass voice: custom drop bassline OR punchy bouncing octave slap pattern on the Drop!
          const rawBass = (dropData?.bass ?? pattern.bass)[effIdx];
          if (rawBass !== null && rawBass !== undefined) {
            const bounceUp =
              useDropSection && !hasCustomDrop && effIdx % 2 === 1 && effIdx % 4 !== 0 && rawBass <= 52;
            const bassNote = bounceUp ? rawBass + 12 : rawBass;
            const bassBoost = isDropPeak ? 1.14 : 1.0;
            playVoiceNote(
              bassNote,
              pattern.bassInst,
              pattern.bassWave,
              pattern.bassVol * (idx % 4 === 0 ? 1.08 : 0.95) * bassBoost,
              durSec * (bounceUp ? 1.1 : 1.9),
              now
            );
            if (useDropSection && idx % 8 === 0 && rawBass >= 36) {
              this.playTone(midiToHz(rawBass - 12), 'sine', pattern.bassVol * 0.72, durSec * 2.1, now, this.musicGain);
            }
          }

          // Arp enters fully on Groove/Drop/Encore (held back slightly on Intro for dynamic arc)
          const arpArr = dropData?.arp ?? pattern.arp;
          if (arpArr && pattern.arpVol) {
            const allowArp = isDarkEnding || phase !== 'intro' || (isLongSource && localPos >= 32);
            const arp = arpArr[effIdx];
            if (allowArp && arp !== null && arp !== undefined) {
              const arpBoost = isDropPeak ? 1.18 : 0.92;
              playVoiceNote(
                arp,
                pattern.arpInst,
                pattern.arpWave ?? 'triangle',
                pattern.arpVol * (isEven ? 1.02 : 0.84) * arpBoost,
                durSec * 0.96,
                now
              );
              // Sparkly double-time shimmer during second half of Drop & Encore!
              if ((isSecondDropHalf || phase === 'encore') && isHighEnergy && idx % 2 === 0 && arp <= 78) {
                playVoiceNote(
                  arp + 12,
                  pattern.arpInst,
                  pattern.arpWave ?? 'triangle',
                  pattern.arpVol * 0.42,
                  durSec * 0.65,
                  now + durSec * 0.5
                );
              }
            }
          }

          // Counter-melody / synthbrass / sax stabs blossom during Drop & Encore
          const counterArr = dropData?.counter ?? pattern.counter;
          const counterInst = dropData?.counterInst ?? pattern.counterInst;
          if (counterArr && counterInst && pattern.counterVol) {
            const allowCounter =
              phase === 'drop' || phase === 'encore' || isCalmBridge || (phase === 'groove' && isHighEnergy);
            const ctr = counterArr[effIdx];
            if (allowCounter && ctr !== null && ctr !== undefined) {
              const ctrMult = isDropPeak ? (isHighEnergy ? 1.24 : 1.04) : isCalmBridge ? 0.92 : 0.76;
              playVoiceNote(
                ctr,
                counterInst,
                'sawtooth',
                pattern.counterVol * ctrMult,
                durSec * (isDropPeak ? 2.65 : 2.3),
                now
              );
            }
          }

          // Extra orchestral layer (organ, strings, cello, harpsichord, choir, bell, glockenspiel)
          const layerArr = dropData?.layer ?? pattern.layer;
          const layerInst = dropData?.layerInst ?? pattern.layerInst;
          if (layerArr && layerInst && pattern.layerVol) {
            const allowLayer =
              phase === 'drop' || phase === 'encore' || (phase === 'intro' && localPos >= 32);
            const lay = layerArr[effIdx];
            if (allowLayer && lay !== null && lay !== undefined) {
              const layMult = isDropPeak ? 1.2 : 0.85;
              playVoiceNote(
                lay,
                layerInst,
                'triangle',
                pattern.layerVol * layMult,
                durSec * (isDropPeak ? 2.4 : 2.0),
                now
              );
            }
          }

          // Drums scale dynamically: lighter in Intro, full in Groove, NEW driving beat in Drop/Encore!
          if (pattern.drums && pattern.drumVol && !isDarkEnding) {
            const d = dropData?.drums
              ? dropData.drums[effIdx]
              : useDropSection
                ? dropDriveDrums[idx % dropDriveDrums.length]
                : pattern.drums[idx];
            const isIntroSoft = phase === 'intro' && !isHighEnergy;
            const drumScale = isDropPeak
              ? isHighEnergy
                ? 1.2
                : 1.04
              : phase === 'groove' || isCalmBridge
                ? 1.0
                : isHighEnergy
                  ? 0.82
                  : 0.55;
            const dv = pattern.drumVol * drumScale * (idx % 4 === 0 ? 1.08 : isEven ? 0.95 : 0.82);

            if (!isIntroSoft || idx % 4 === 0) {
              playDrumHit(d, dv, now, idx % 8 < 4);
            }

            // Energetic turnaround fills right before looping back
            if (useDropSection) {
              const atEndOfDrop = phase === 'drop' && localPos >= dropLen - 4;
              const atEndOfEncore = phase === 'encore' && localPos >= encoreLen - 4;
              if (atEndOfDrop || atEndOfEncore) {
                playDrumHit(localPos % 2 === 0 ? 'p' : 's', dv * 1.02, now, true);
              }
            }
          }
        }
      }

      this.stepTimes.push({ step: curStep, time: when });
      if (this.stepTimes.length > 32) {
        this.stepTimes.splice(0, this.stepTimes.length - 32);
      }
      this.stepIndex++;
      return stepSec;
    };

    const LOOKAHEAD_MS = 25;
    const SCHEDULE_AHEAD_SEC = 0.16;

    const schedulerTick = (expectedTrack: TrackId) => {
      if (this.currentTrack !== expectedTrack) return;
      if (!this.ctx || this.ctx.state !== 'running') {
        this.nextStepTime = 0;
        this.timer = window.setTimeout(() => schedulerTick(expectedTrack), 80);
        return;
      }

      const audioNow = this.ctx.currentTime;
      if (this.nextStepTime === 0) {
        this.nextStepTime = audioNow + 0.03;
      } else if (this.nextStepTime < audioNow - 0.18) {
        // Recover gracefully after tab sleep or heavy main-thread stall without burst catch-up
        this.nextStepTime = audioNow + 0.04;
      }

      let guard = 0;
      while (this.nextStepTime < audioNow + SCHEDULE_AHEAD_SEC && guard < 8) {
        const stepSec = scheduleStep(expectedTrack, this.nextStepTime);
        this.nextStepTime += stepSec;
        guard++;
      }

      this.timer = window.setTimeout(() => schedulerTick(expectedTrack), LOOKAHEAD_MS);
    };

    schedulerTick(track);
  }

  private playRiser(durationSec: number, now: number, intense: boolean): void {
    if (!this.ctx || !this.noiseBuffer || !this.musicGain) return;
    this.stopActiveRiser();
    const safeDur = Math.max(0.25, durationSec);
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(intense ? 2.4 : 1.4, now);
    filter.frequency.setValueAtTime(intense ? 260 : 220, now);
    filter.frequency.exponentialRampToValueAtTime(intense ? 5200 : 1900, now + safeDur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(intense ? 0.14 : 0.055, now + safeDur * 0.94);
    g.gain.linearRampToValueAtTime(0.0001, now + safeDur + 0.02);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    src.start(now);
    src.stop(now + safeDur + 0.05);

    this.activeRiserSrc = src;
    this.activeRiserGain = g;
    src.onended = () => {
      if (this.activeRiserSrc === src) {
        this.activeRiserSrc = null;
        this.activeRiserGain = null;
      }
    };
  }

  private playDropImpact(now: number, intense: boolean): void {
    if (!this.ctx || !this.noiseBuffer || !this.musicGain) return;
    // Deep sub-bass drop boom
    const sub = this.ctx.createOscillator();
    const subG = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(intense ? 112 : 84, now);
    sub.frequency.exponentialRampToValueAtTime(intense ? 34 : 38, now + (intense ? 0.58 : 0.45));
    subG.gain.setValueAtTime(0.0001, now);
    subG.gain.linearRampToValueAtTime(intense ? 0.3 : 0.14, now + 0.01);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + (intense ? 0.62 : 0.48));
    sub.connect(subG);
    subG.connect(this.musicGain);
    sub.start(now);
    sub.stop(now + 0.66);

    // Sparkling wide crash / bloom shimmer
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const hp = this.ctx.createBiquadFilter();
    hp.type = intense ? 'highpass' : 'bandpass';
    hp.frequency.setValueAtTime(intense ? 3800 : 2400, now);
    if (!intense) hp.Q.setValueAtTime(1.5, now);
    const cg = this.ctx.createGain();
    cg.gain.setValueAtTime(0.0001, now);
    cg.gain.linearRampToValueAtTime(intense ? 0.14 : 0.055, now + 0.008);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + (intense ? 0.95 : 0.72));
    src.connect(hp);
    hp.connect(cg);
    cg.connect(this.musicGain);
    src.start(now);
    src.stop(now + (intense ? 1.0 : 0.76));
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
      case 'marimba': {
        const f = ctx.createOscillator();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const go = ctx.createGain();
        f.type = 'sine'; f.frequency.setValueAtTime(freq, t);
        o.type = 'sine'; o.frequency.setValueAtTime(freq * 4, t);
        const dec = Math.min(0.28, safeDur * 1.05);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        go.gain.setValueAtTime(vol * 0.3, t);
        go.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
        f.connect(g); g.connect(dest);
        o.connect(go); go.connect(dest);
        f.start(t); o.start(t);
        f.stop(t + dec + 0.03); o.stop(t + 0.06);
        break;
      }
      case 'kalimba': {
        const f = ctx.createOscillator();
        const t2 = ctx.createOscillator();
        const g = ctx.createGain();
        const gt = ctx.createGain();
        f.type = 'sine'; f.frequency.setValueAtTime(freq, t);
        t2.type = 'triangle'; t2.frequency.setValueAtTime(freq * 2.95, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.65);
        gt.gain.setValueAtTime(vol * 0.24, t);
        gt.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.08, safeDur * 0.35));
        f.connect(g); g.connect(dest);
        t2.connect(gt); gt.connect(dest);
        f.start(t); t2.start(t);
        f.stop(t + safeDur * 1.7); t2.stop(t + 0.12);
        break;
      }
      case 'rhodes': {
        const f = ctx.createOscillator();
        const tine = ctx.createOscillator();
        const trem = ctx.createOscillator();
        const tremG = ctx.createGain();
        const g = ctx.createGain();
        const gt = ctx.createGain();
        const flt = ctx.createBiquadFilter();
        f.type = 'sine'; f.frequency.setValueAtTime(freq, t);
        tine.type = 'sine'; tine.frequency.setValueAtTime(freq * 2, t);
        trem.type = 'sine'; trem.frequency.setValueAtTime(4.8, t);
        tremG.gain.value = vol * 0.16;
        flt.type = 'lowpass'; flt.frequency.setValueAtTime(1600, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.92, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.6);
        gt.gain.setValueAtTime(vol * 0.22, t);
        gt.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.18, safeDur * 0.6));
        trem.connect(tremG); tremG.connect(g.gain);
        f.connect(flt); flt.connect(g); g.connect(dest);
        tine.connect(gt); gt.connect(dest);
        f.start(t); tine.start(t); trem.start(t);
        f.stop(t + safeDur * 1.65); tine.stop(t + 0.22); trem.stop(t + safeDur * 1.65);
        break;
      }
      case 'cello': {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const vib = ctx.createOscillator();
        const vibG = ctx.createGain();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, t); o1.detune.setValueAtTime(-5, t);
        o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 0.5, t);
        vib.type = 'sine'; vib.frequency.setValueAtTime(5.1, t);
        vibG.gain.value = 2.6;
        vib.connect(vibG); vibG.connect(o1.frequency);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(520, t);
        flt.frequency.linearRampToValueAtTime(980, t + Math.min(0.12, safeDur * 0.4));
        const atk = Math.min(0.075, safeDur * 0.32);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.72, t + atk);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.38);
        o1.connect(flt); o2.connect(flt); flt.connect(g); g.connect(dest);
        o1.start(t); o2.start(t); vib.start(t);
        o1.stop(t + safeDur * 1.42); o2.stop(t + safeDur * 1.42); vib.stop(t + safeDur * 1.42);
        break;
      }
      case 'accordion': {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        // Classic warm musette detuned reed pair
        o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, t); o1.detune.setValueAtTime(-9, t);
        o2.type = 'sawtooth'; o2.frequency.setValueAtTime(freq, t); o2.detune.setValueAtTime(9, t);
        flt.type = 'bandpass';
        flt.frequency.setValueAtTime(Math.min(2600, Math.max(700, freq * 2.4)), t);
        flt.Q.setValueAtTime(0.95, t);
        const atk = Math.min(0.025, safeDur * 0.18);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.8, t + atk);
        g.gain.setValueAtTime(vol * 0.7, t + Math.max(atk, safeDur * 0.75));
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.18);
        o1.connect(flt); o2.connect(flt); flt.connect(g); g.connect(dest);
        o1.start(t); o2.start(t);
        o1.stop(t + safeDur * 1.22); o2.stop(t + safeDur * 1.22);
        break;
      }
      case 'vibraphone': {
        const f = ctx.createOscillator();
        const h = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        const g = ctx.createGain();
        const gh = ctx.createGain();
        f.type = 'sine'; f.frequency.setValueAtTime(freq, t);
        h.type = 'sine'; h.frequency.setValueAtTime(freq * 4, t);
        lfo.type = 'sine'; lfo.frequency.setValueAtTime(6.2, t);
        lfoG.gain.value = vol * 0.2;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 2.1);
        gh.gain.setValueAtTime(vol * 0.16, t);
        gh.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.28, safeDur * 0.8));
        lfo.connect(lfoG); lfoG.connect(g.gain);
        f.connect(g); g.connect(dest);
        h.connect(gh); gh.connect(dest);
        f.start(t); h.start(t); lfo.start(t);
        f.stop(t + safeDur * 2.15); h.stop(t + 0.34); lfo.stop(t + safeDur * 2.15);
        break;
      }
      case 'koto': {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o1.type = 'sawtooth'; o2.type = 'triangle';
        // Quick silk pluck pitch bend
        o1.frequency.setValueAtTime(freq * 1.035, t);
        o1.frequency.exponentialRampToValueAtTime(freq, t + 0.032);
        o2.frequency.setValueAtTime(freq * 2, t);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(3400, t);
        flt.frequency.exponentialRampToValueAtTime(860, t + Math.min(0.22, safeDur * 0.8));
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.78, t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.25);
        o1.connect(flt); o2.connect(flt); flt.connect(g); g.connect(dest);
        o1.start(t); o2.start(t);
        o1.stop(t + safeDur * 1.3); o2.stop(t + safeDur * 1.3);
        break;
      }
      case 'nylon': {
        const f = ctx.createOscillator();
        const b = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        f.type = 'triangle'; f.frequency.setValueAtTime(freq, t);
        b.type = 'sawtooth'; b.frequency.setValueAtTime(freq, t);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(2200, t);
        flt.frequency.exponentialRampToValueAtTime(620, t + Math.min(0.26, safeDur * 0.9));
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.35);
        f.connect(flt); b.connect(flt); flt.connect(g); g.connect(dest);
        f.start(t); b.start(t);
        f.stop(t + safeDur * 1.4); b.stop(t + safeDur * 1.4);
        break;
      }
      case 'trumpet': {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const vib = ctx.createOscillator();
        const vibG = ctx.createGain();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, t); o1.detune.setValueAtTime(-3, t);
        o2.type = 'square'; o2.frequency.setValueAtTime(freq, t); o2.detune.setValueAtTime(3, t);
        vib.type = 'sine'; vib.frequency.setValueAtTime(5.6, t);
        vibG.gain.value = 2.0;
        vib.connect(vibG); vibG.connect(o1.frequency);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(720, t);
        flt.frequency.exponentialRampToValueAtTime(3100, t + 0.045);
        flt.frequency.exponentialRampToValueAtTime(1450, t + safeDur * 1.15);
        flt.Q.setValueAtTime(1.5, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.68, t + 0.022);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.18);
        o1.connect(flt); o2.connect(flt); flt.connect(g); g.connect(dest);
        o1.start(t); o2.start(t); vib.start(t);
        o1.stop(t + safeDur * 1.24); o2.stop(t + safeDur * 1.24); vib.stop(t + safeDur * 1.24);
        break;
      }
      case 'ocarina': {
        const f = ctx.createOscillator();
        const vib = ctx.createOscillator();
        const vibG = ctx.createGain();
        const g = ctx.createGain();
        f.type = 'sine'; f.frequency.setValueAtTime(freq, t);
        vib.type = 'sine'; vib.frequency.setValueAtTime(5.0, t);
        vibG.gain.value = 3.5;
        vib.connect(vibG); vibG.connect(f.frequency);
        const atk = Math.min(0.04, safeDur * 0.22);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + atk);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.38);
        f.connect(g); g.connect(dest);
        f.start(t); vib.start(t);
        f.stop(t + safeDur * 1.42); vib.stop(t + safeDur * 1.42);
        // Subtle earthy breath puff
        if (this.noiseBuffer) {
          const ns = ctx.createBufferSource();
          ns.buffer = this.noiseBuffer;
          const bf = ctx.createBiquadFilter();
          bf.type = 'bandpass'; bf.frequency.value = freq * 1.5; bf.Q.value = 3.2;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(vol * 0.14, t);
          ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
          ns.connect(bf); bf.connect(ng); ng.connect(dest);
          ns.start(t); ns.stop(t + 0.065);
        }
        break;
      }
      case 'synthpad': {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const o3 = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, t); o1.detune.setValueAtTime(-11, t);
        o2.type = 'sawtooth'; o2.frequency.setValueAtTime(freq, t); o2.detune.setValueAtTime(11, t);
        o3.type = 'triangle'; o3.frequency.setValueAtTime(freq * 0.5, t);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(420, t);
        flt.frequency.linearRampToValueAtTime(1400, t + Math.min(0.22, safeDur * 0.7));
        const atk = Math.min(0.11, safeDur * 0.36);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.52, t + atk);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.6);
        o1.connect(flt); o2.connect(flt); o3.connect(flt); flt.connect(g); g.connect(dest);
        o1.start(t); o2.start(t); o3.start(t);
        o1.stop(t + safeDur * 1.65); o2.stop(t + safeDur * 1.65); o3.stop(t + safeDur * 1.65);
        break;
      }
      case 'acid': {
        const o = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(freq, t);
        flt.type = 'lowpass';
        flt.Q.setValueAtTime(6.5, t);
        flt.frequency.setValueAtTime(Math.min(3600, freq * 8), t);
        flt.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 1.35), t + Math.min(0.16, safeDur * 0.72));
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.85, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.05);
        o.connect(flt); flt.connect(g); g.connect(dest);
        o.start(t); o.stop(t + safeDur * 1.1);
        break;
      }
      case 'harpsichord': {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, t);
        o2.type = 'square'; o2.frequency.setValueAtTime(freq * 2, t);
        flt.type = 'highpass'; flt.frequency.setValueAtTime(320, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.62, t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.05);
        o1.connect(flt); o2.connect(flt); flt.connect(g); g.connect(dest);
        o1.start(t); o2.start(t);
        o1.stop(t + safeDur * 1.1); o2.stop(t + safeDur * 1.1);
        break;
      }
      case 'choir': {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const f1 = ctx.createBiquadFilter();
        const f2 = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, t); o1.detune.setValueAtTime(-7, t);
        o2.type = 'sawtooth'; o2.frequency.setValueAtTime(freq, t); o2.detune.setValueAtTime(7, t);
        // Vowel "Ah/Oo" formant filter pair
        f1.type = 'bandpass'; f1.frequency.setValueAtTime(680, t); f1.Q.setValueAtTime(3.6, t);
        f2.type = 'bandpass'; f2.frequency.setValueAtTime(1180, t); f2.Q.setValueAtTime(4.2, t);
        const atk = Math.min(0.12, safeDur * 0.35);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 1.15, t + atk);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.65);
        o1.connect(f1); o2.connect(f1); o1.connect(f2); o2.connect(f2);
        f1.connect(g); f2.connect(g); g.connect(dest);
        o1.start(t); o2.start(t);
        o1.stop(t + safeDur * 1.7); o2.stop(t + safeDur * 1.7);
        break;
      }
      case 'glockenspiel': {
        const f = ctx.createOscillator();
        const m = ctx.createOscillator();
        const g = ctx.createGain();
        const gm = ctx.createGain();
        f.type = 'sine'; f.frequency.setValueAtTime(freq, t);
        m.type = 'sine'; m.frequency.setValueAtTime(freq * 2.756, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 2.2);
        gm.gain.setValueAtTime(vol * 0.34, t);
        gm.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.16, safeDur * 0.55));
        f.connect(g); g.connect(dest);
        m.connect(gm); gm.connect(dest);
        f.start(t); m.start(t);
        f.stop(t + safeDur * 2.25); m.stop(t + 0.22);
        break;
      }
      case 'steeldrum': {
        const f = ctx.createOscillator();
        const h2 = ctx.createOscillator();
        const h3 = ctx.createOscillator();
        const g = ctx.createGain();
        const g2 = ctx.createGain();
        const g3 = ctx.createGain();
        f.type = 'sine';
        f.frequency.setValueAtTime(freq * 0.992, t);
        f.frequency.linearRampToValueAtTime(freq, t + 0.02);
        h2.type = 'sine'; h2.frequency.setValueAtTime(freq * 2, t);
        h3.type = 'triangle'; h3.frequency.setValueAtTime(freq * 3, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.45);
        g2.gain.value = 0.45;
        g3.gain.value = 0.14;
        f.connect(g); h2.connect(g2); g2.connect(g); h3.connect(g3); g3.connect(g); g.connect(dest);
        f.start(t); h2.start(t); h3.start(t);
        f.stop(t + safeDur * 1.5); h2.stop(t + safeDur * 1.5); h3.stop(t + safeDur * 1.5);
        break;
      }
      case 'sitar': {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o1.type = 'sawtooth'; o2.type = 'sawtooth';
        // Expressive slide into pitch + resonant jawari buzz
        o1.frequency.setValueAtTime(freq * 0.955, t);
        o1.frequency.exponentialRampToValueAtTime(freq, t + 0.048);
        o2.frequency.setValueAtTime(freq * 2.003, t);
        flt.type = 'bandpass';
        flt.frequency.setValueAtTime(Math.min(2900, freq * 3.1), t);
        flt.Q.setValueAtTime(3.0, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.95, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.4);
        o1.connect(flt); o2.connect(flt); flt.connect(g); g.connect(dest);
        o1.start(t); o2.start(t);
        o1.stop(t + safeDur * 1.45); o2.stop(t + safeDur * 1.45);
        break;
      }
      case 'sax': {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const vib = ctx.createOscillator();
        const vibG = ctx.createGain();
        const flt = ctx.createBiquadFilter();
        const peak = ctx.createBiquadFilter();
        const g = ctx.createGain();
        // Expressive upward scoop into the note like a live alto/tenor sax
        o1.type = 'sawtooth';
        o1.frequency.setValueAtTime(freq * 0.96, t);
        o1.frequency.exponentialRampToValueAtTime(freq, t + Math.min(0.04, safeDur * 0.25));
        o2.type = 'triangle';
        o2.frequency.setValueAtTime(freq * 0.96, t);
        o2.frequency.exponentialRampToValueAtTime(freq, t + Math.min(0.04, safeDur * 0.25));
        o2.detune.setValueAtTime(4, t);
        vib.type = 'sine';
        vib.frequency.setValueAtTime(5.8, t);
        vibG.gain.setValueAtTime(0.001, t);
        vibG.gain.linearRampToValueAtTime(freq * 0.011, t + Math.min(0.14, safeDur * 0.5));
        vib.connect(vibG);
        vibG.connect(o1.frequency);
        vibG.connect(o2.frequency);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(680, t);
        flt.frequency.exponentialRampToValueAtTime(Math.min(3400, freq * 3.6), t + Math.min(0.055, safeDur * 0.3));
        flt.frequency.exponentialRampToValueAtTime(Math.min(2000, freq * 2.1), t + safeDur * 1.15);
        flt.Q.setValueAtTime(2.2, t);
        peak.type = 'peaking';
        peak.frequency.setValueAtTime(1150, t);
        peak.gain.setValueAtTime(5.5, t);
        peak.Q.setValueAtTime(1.8, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.72, t + Math.min(0.028, safeDur * 0.18));
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.28);
        o1.connect(flt); o2.connect(flt); flt.connect(peak); peak.connect(g); g.connect(dest);
        o1.start(t); o2.start(t); vib.start(t);
        o1.stop(t + safeDur * 1.34); o2.stop(t + safeDur * 1.34); vib.stop(t + safeDur * 1.34);
        // Subtle breathy reed chiff on attack
        if (this.noiseBuffer) {
          const ns = ctx.createBufferSource();
          ns.buffer = this.noiseBuffer;
          const bf = ctx.createBiquadFilter();
          bf.type = 'bandpass'; bf.frequency.value = Math.min(2800, freq * 2.4); bf.Q.value = 2.6;
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(vol * 0.16, t);
          ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);
          ns.connect(bf); bf.connect(ng); ng.connect(dest);
          ns.start(t); ns.stop(t + 0.056);
        }
        break;
      }
      case 'synthbrass': {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const o3 = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq, t); o1.detune.setValueAtTime(-9, t);
        o2.type = 'sawtooth'; o2.frequency.setValueAtTime(freq, t); o2.detune.setValueAtTime(9, t);
        o3.type = 'sawtooth'; o3.frequency.setValueAtTime(freq, t);
        sub.type = 'triangle'; sub.frequency.setValueAtTime(freq * 0.5, t);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(520, t);
        flt.frequency.exponentialRampToValueAtTime(3400, t + Math.min(0.045, safeDur * 0.25));
        flt.frequency.exponentialRampToValueAtTime(1250, t + safeDur * 1.1);
        flt.Q.setValueAtTime(1.9, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.5, t + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 1.15);
        o1.connect(flt); o2.connect(flt); o3.connect(flt); sub.connect(flt);
        flt.connect(g); g.connect(dest);
        o1.start(t); o2.start(t); o3.start(t); sub.start(t);
        o1.stop(t + safeDur * 1.2); o2.stop(t + safeDur * 1.2);
        o3.stop(t + safeDur * 1.2); sub.stop(t + safeDur * 1.2);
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
    this.playTone(195, 'triangle', vol * 1.15, 0.14, now, this.musicGain, 76);
  }

  private playKick(vol: number, now: number, heavy = false): void {
    if (!this.musicGain) return;
    this.playTone(heavy ? 155 : 135, 'sine', vol * (heavy ? 1.55 : 1.38), heavy ? 0.19 : 0.14, now, this.musicGain, heavy ? 34 : 38);
    // Crisp beater click transient
    if (this.noiseBuffer && this.ctx) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = heavy ? 1800 : 1200; bp.Q.value = 1.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol * 0.25, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
      src.connect(bp); bp.connect(g); g.connect(this.musicGain);
      src.start(now); src.stop(now + 0.024);
    }
  }

  private playSnare(vol: number, now: number): void {
    if (!this.ctx || !this.noiseBuffer || !this.musicGain) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1150;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(now);
    src.stop(now + 0.11);
    // Snare body snap
    this.playTone(190, 'triangle', vol * 0.55, 0.065, now, this.musicGain, 110);
  }

  private playClap(vol: number, now: number): void {
    if (!this.ctx || !this.noiseBuffer || !this.musicGain) return;
    [0, 0.011, 0.022].forEach((offset, i) => {
      if (!this.ctx || !this.noiseBuffer || !this.musicGain) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 1480; bp.Q.value = 1.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol * (i === 2 ? 1.0 : 0.65), now + offset);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + (i === 2 ? 0.11 : 0.025));
      src.connect(bp); bp.connect(g); g.connect(this.musicGain);
      src.start(now + offset); src.stop(now + offset + 0.12);
    });
  }

  private playHat(vol: number, now: number, open = false): void {
    if (!this.ctx || !this.noiseBuffer || !this.musicGain) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = open ? 4600 : 5400;
    const gain = this.ctx.createGain();
    const dur = open ? 0.12 : 0.035;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  private playRim(vol: number, now: number): void {
    if (!this.musicGain) return;
    this.playTone(980, 'triangle', vol * 0.72, 0.032, now, this.musicGain, 420);
    this.playTone(1740, 'square', vol * 0.25, 0.018, now, this.musicGain, 900);
  }

  private playConga(vol: number, now: number, high: boolean): void {
    if (!this.musicGain) return;
    const f0 = high ? 310 : 210;
    this.playTone(f0, 'sine', vol * 1.15, 0.13, now, this.musicGain, f0 * 0.62);
    this.playTone(f0 * 1.9, 'triangle', vol * 0.28, 0.04, now, this.musicGain, f0);
  }

  private playShaker(vol: number, now: number): void {
    if (!this.ctx || !this.noiseBuffer || !this.musicGain) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 6400; bp.Q.value = 1.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    src.connect(bp); bp.connect(g); g.connect(this.musicGain);
    src.start(now); src.stop(now + 0.065);
  }

  private playCowbell(vol: number, now: number): void {
    if (!this.musicGain) return;
    this.playTone(540, 'square', vol * 0.42, 0.085, now, this.musicGain);
    this.playTone(800, 'square', vol * 0.34, 0.075, now, this.musicGain);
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
  public getCurrentTrack(): TrackId {
    return this.currentTrack;
  }

  public restartTrack(track: TrackId): void {
    this.currentTrack = 'none';
    this.playTrack(track);
  }

  public getTrackProgress(): {
    track: TrackId;
    elapsedSec: number;
    durationSec: number;
    dropAtSec: number | null;
    phaseLabel: string;
  } | null {
    if (this.currentTrack === 'none') return null;
    const t = getTrackTiming(this.currentTrack);
    let activeStep = this.displayStep;
    if (this.ctx && this.ctx.state === 'running' && this.stepTimes.length > 0) {
      const now = this.ctx.currentTime;
      while (this.stepTimes.length > 1 && this.stepTimes[1].time <= now) {
        this.stepTimes.shift();
      }
      if (this.stepTimes[0].time <= now) {
        activeStep = this.stepTimes[0].step;
        this.displayStep = activeStep;
      }
    }
    const cyclePos = activeStep % t.cycleLen;
    const elapsedSec = (cyclePos * t.baseStepMs) / 1000;
    const durationSec = (t.cycleLen * t.baseStepMs) / 1000;
    const dropStart = t.introLen + t.grooveLen + t.buildLen;
    const dropAtSec = !t.isHighEnergy || t.isDarkEnding ? null : (dropStart * t.baseStepMs) / 1000;

    let phaseLabel = 'INTRO';
    if (t.isDarkEnding) phaseLabel = 'ECO';
    else if (!t.isHighEnergy) {
      if (cyclePos < t.introLen) phaseLabel = 'INTRO';
      else if (cyclePos < dropStart) phaseLabel = 'VERSO';
      else phaseLabel = 'CORO';
    } else if (cyclePos < t.introLen) phaseLabel = 'INTRO';
    else if (cyclePos < t.introLen + t.grooveLen) phaseLabel = 'GROOVE';
    else if (cyclePos < dropStart) {
      const bPos = cyclePos - (t.introLen + t.grooveLen);
      phaseLabel = bPos >= 12 ? 'PAUSA' : 'SUBIDA';
    } else if (cyclePos < dropStart + t.dropLen) phaseLabel = 'DROP';
    else phaseLabel = 'BIS';

    return { track: this.currentTrack, elapsedSec, durationSec, dropAtSec, phaseLabel };
  }
}

export type MusicCategory = 'Zonas y Menú' | 'Jefes' | 'Enemigos' | 'DLC I' | 'DLC II';

export interface MusicTrackInfo {
  id: Exclude<TrackId, 'none'>;
  title: string;
  category: MusicCategory;
  durationSec: number;
  dropAtSec: number | null;
  bpm: number;
}

function extractScale(pattern: TrackPattern): number[] {
  const pcs = new Set<number>();
  for (const n of pattern.lead) if (n !== null && n !== undefined) pcs.add(((n % 12) + 12) % 12);
  for (const n of pattern.bass) if (n !== null && n !== undefined) pcs.add(((n % 12) + 12) % 12);
  const sorted = Array.from(pcs).sort((a, b) => a - b);
  return sorted.length >= 5 ? sorted : [0, 2, 3, 5, 7, 8, 10];
}

function shiftInScale(midi: number, scale: number[], degreeSteps: number): number {
  const pc = ((midi % 12) + 12) % 12;
  let oct = Math.floor(midi / 12);
  let pos = scale.indexOf(pc);
  if (pos === -1) return midi + degreeSteps * 2;
  pos += degreeSteps;
  while (pos >= scale.length) {
    pos -= scale.length;
    oct += 1;
  }
  while (pos < 0) {
    pos += scale.length;
    oct -= 1;
  }
  return Math.max(24, Math.min(90, oct * 12 + scale[pos]));
}

function getTrackTiming(track: Exclude<TrackId, 'none'>) {
  const pattern = TRACKS[track];
  const baseLen = pattern.length;
  const baseStepMs = (60 / pattern.bpm / pattern.stepsPerBeat) * 1000;
  const swing = Math.max(0, Math.min(0.2, pattern.swing ?? 0));
  const baseReverb = pattern.reverb ?? 0.2;
  const isDarkEnding = track === 'ending_dark';
  const isHighEnergy =
    track.startsWith('boss_') ||
    track.startsWith('dlc_boss_') ||
    track === 'battle_normal' ||
    track.startsWith('enemy_');
  const isLongSource = baseLen >= 64;
  const isFinalBoss =
    track === 'boss_aurelio' ||
    track === 'boss_true' ||
    track === 'boss_final_combo' ||
    track === 'dlc_boss_final' ||
    track === 'boss_heraldo' ||
    track === 'boss_archivista';
  const introLen = isLongSource ? 64 : baseLen;
  const grooveLen = isLongSource ? 0 : baseLen;
  const buildLen = 16;
  const dropLen = isLongSource ? 64 : baseLen * 2;
  const encoreLen = isFinalBoss ? 64 : isLongSource ? 32 : 0;
  const cycleLen = isDarkEnding ? baseLen : introLen + grooveLen + buildLen + dropLen + encoreLen;
  return {
    baseLen,
    baseStepMs,
    swing,
    baseReverb,
    isDarkEnding,
    isHighEnergy,
    isLongSource,
    introLen,
    grooveLen,
    buildLen,
    dropLen,
    encoreLen,
    cycleLen,
  };
}

const RAW_TRACK_CATALOG: { id: Exclude<TrackId, 'none'>; title: string; category: MusicCategory }[] = [
  // Zonas y Menú
  { id: 'title', title: 'Nana de Ceniza (Menú)', category: 'Zonas y Menú' },
  { id: 'ruins', title: 'Ruinas de Ceniza', category: 'Zonas y Menú' },
  { id: 'forest', title: 'Bosque de Papel', category: 'Zonas y Menú' },
  { id: 'salt', title: 'Llanura de Sal', category: 'Zonas y Menú' },
  { id: 'thorns', title: 'Senda de Espinas', category: 'Zonas y Menú' },
  { id: 'puzzle', title: 'Enigma de las Runas', category: 'Zonas y Menú' },
  { id: 'clock', title: 'Relojería Hundida', category: 'Zonas y Menú' },
  { id: 'sanctuary', title: 'Santuario del Silencio', category: 'Zonas y Menú' },
  { id: 'secret', title: 'Cámara del Minuto Cero', category: 'Zonas y Menú' },
  { id: 'ending_pacifist', title: 'Alba de Papel (Final)', category: 'Zonas y Menú' },
  { id: 'ending_dark', title: 'Trono de Silencio (Final)', category: 'Zonas y Menú' },

  // Jefes
  { id: 'boss_mora', title: 'Mora · Guardiana del Farol', category: 'Jefes' },
  { id: 'boss_vesper', title: 'Víspera · Sastre de Sombras', category: 'Jefes' },
  { id: 'boss_chronos', title: 'Chronos · Centinela Eterno', category: 'Jefes' },
  { id: 'boss_umbra', title: 'Umbra · Sombra del Valle', category: 'Jefes' },
  { id: 'boss_velora', title: 'Vélora · Guardiana de Cristal', category: 'Jefes' },
  { id: 'boss_aurelio', title: 'Rey Aurelio', category: 'Jefes' },
  { id: 'boss_true', title: 'El Latido Eterno', category: 'Jefes' },
  { id: 'boss_final_combo', title: 'Sinfonía de Ceniza', category: 'Jefes' },

  // Enemigos (Base)
  { id: 'battle_normal', title: 'Duelo en el Valle', category: 'Enemigos' },
  { id: 'enemy_moth', title: 'Polilla de Ceniza', category: 'Enemigos' },
  { id: 'enemy_ink_wraith', title: 'Espectro de Tinta', category: 'Enemigos' },
  { id: 'enemy_pendulum', title: 'Autómata de Péndulo', category: 'Enemigos' },
  { id: 'enemy_salt_beetle', title: 'Escarabajo de Sal', category: 'Enemigos' },
  { id: 'enemy_thorn_stalker', title: 'Acechador de Espinas', category: 'Enemigos' },
  { id: 'enemy_bell_wisp', title: 'Ánima de Campana', category: 'Enemigos' },

  // DLC I · Crónicas del Alba
  { id: 'dlc_citadel', title: 'Ciudadela del Alba', category: 'DLC I' },
  { id: 'dlc_grove', title: 'Bosque de Seda', category: 'DLC I' },
  { id: 'dlc_aqueduct', title: 'Acueducto Blanco', category: 'DLC I' },
  { id: 'enemy_marble_guard', title: 'Guardia de Mármol', category: 'DLC I' },
  { id: 'enemy_dawn_moth', title: 'Polilla del Alba', category: 'DLC I' },
  { id: 'enemy_silk_drifter', title: 'Tejido Errante', category: 'DLC I' },
  { id: 'enemy_aqueduct_echo', title: 'Eco del Acueducto', category: 'DLC I' },
  { id: 'enemy_ash_knight', title: 'Caballero Cenizo', category: 'DLC I' },
  { id: 'boss_cefiro', title: 'Céfiro · Espada del Viento', category: 'DLC I' },
  { id: 'boss_niobe', title: 'Níobe · Madre de Campanas', category: 'DLC I' },
  { id: 'boss_primordial', title: 'Sombra Primordial', category: 'DLC I' },
  { id: 'boss_heraldo', title: 'Heraldo del Silencio', category: 'DLC I' },
  { id: 'dlc_boss_secret', title: 'Duelo Secreto del Alba', category: 'DLC I' },
  { id: 'dlc_boss_final', title: 'Trono del Alba (Final)', category: 'DLC I' },

  // DLC II · El Archivo de las Sombras
  { id: 'dlc2_catacombs', title: 'Catacumbas de Tinta', category: 'DLC II' },
  { id: 'dlc2_observatory', title: 'Observatorio Roto', category: 'DLC II' },
  { id: 'dlc2_library', title: 'Biblioteca del Eclipse', category: 'DLC II' },
  { id: 'enemy_ink_hound', title: 'Sabueso de Tinta', category: 'DLC II' },
  { id: 'enemy_page_wisp', title: 'Ánima de Página', category: 'DLC II' },
  { id: 'enemy_mirror_shade', title: 'Escriba de Sombra', category: 'DLC II' },
  { id: 'enemy_quill_knight', title: 'Caballero de Pluma', category: 'DLC II' },
  { id: 'boss_velox', title: 'Vélox · Relámpago de Tinta', category: 'DLC II' },
  { id: 'boss_astrea', title: 'Astrea · Dama Estelar', category: 'DLC II' },
  { id: 'boss_archivista', title: 'Archivista Nulo', category: 'DLC II' },
];

export const MUSIC_TRACKS: MusicTrackInfo[] = RAW_TRACK_CATALOG.map((entry) => {
  const t = getTrackTiming(entry.id);
  const durationSec = Math.round((t.cycleLen * t.baseStepMs) / 1000);
  const dropAtSec =
    !t.isHighEnergy || t.isDarkEnding
      ? null
      : ((t.introLen + t.grooveLen + t.buildLen) * t.baseStepMs) / 1000;
  return {
    ...entry,
    durationSec,
    dropAtSec,
    bpm: TRACKS[entry.id].bpm,
  };
});

export const sound = new SoundEngine();
