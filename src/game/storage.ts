import { CampaignId, EndingId, MetaProgress, SaveData } from './types';

const SAVE_KEY = 'ceniza_y_eco_save_v1';
const DLC_SAVE_KEY = 'ceniza_y_eco_dlc_save_v1';
const DLC2_SAVE_KEY = 'ceniza_y_eco_dlc2_save_v1';
const META_KEY = 'ceniza_y_eco_meta_v1';

function saveKeyFor(campaign: CampaignId): string {
  if (campaign === 'dlc2') return DLC2_SAVE_KEY;
  return campaign === 'dlc' ? DLC_SAVE_KEY : SAVE_KEY;
}

const DEFAULT_META: MetaProgress = {
  achievements: [],
  endings: [],
  journal: [],
  seenTutorial: false,
  bestKills: 0,
  runsCompleted: 0,
  muted: false,
};

export function loadMeta(): MetaProgress {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return { ...DEFAULT_META };
    const parsed = JSON.parse(raw) as Partial<MetaProgress>;
    return {
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      endings: Array.isArray(parsed.endings) ? parsed.endings : [],
      journal: Array.isArray(parsed.journal) ? parsed.journal : [],
      seenTutorial: typeof parsed.seenTutorial === 'boolean' ? parsed.seenTutorial : false,
      bestKills: typeof parsed.bestKills === 'number' ? parsed.bestKills : 0,
      runsCompleted: typeof parsed.runsCompleted === 'number' ? parsed.runsCompleted : 0,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
    };
  } catch {
    return { ...DEFAULT_META };
  }
}

export function saveMeta(meta: MetaProgress): void {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    // ignore storage errors
  }
}

export function unlockAchievementInMeta(meta: MetaProgress, id: string): boolean {
  if (meta.achievements.includes(id)) return false;
  meta.achievements.push(id);
  saveMeta(meta);
  return true;
}

export function unlockJournalInMeta(meta: MetaProgress, id: string): boolean {
  if (meta.journal.includes(id)) return false;
  meta.journal.push(id);
  saveMeta(meta);
  return true;
}

export function recordEndingInMeta(meta: MetaProgress, endingId: EndingId, kills: number): boolean {
  const isNew = !meta.endings.includes(endingId);
  if (isNew) meta.endings.push(endingId);
  meta.runsCompleted += 1;
  if (kills > meta.bestKills) meta.bestKills = kills;
  saveMeta(meta);
  return isNew;
}

export function loadSaveFor(campaign: CampaignId): SaveData | null {
  try {
    const raw = localStorage.getItem(saveKeyFor(campaign));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveData;
    if (!parsed || !parsed.player || typeof parsed.player.roomId !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function persistSaveFor(campaign: CampaignId, data: SaveData): void {
  try {
    localStorage.setItem(saveKeyFor(campaign), JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

export function hasSavedGameFor(campaign: CampaignId): boolean {
  return loadSaveFor(campaign) !== null;
}

export function loadSave(): SaveData | null {
  return loadSaveFor('base');
}

export function persistSave(data: SaveData): void {
  persistSaveFor('base', data);
}

export function hasSavedGame(): boolean {
  return hasSavedGameFor('base');
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}
