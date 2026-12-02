import { MeetingRecord, SmartBadgeDevice, SyncStats, EinkCardData } from "../types";
import { initialDevice, sampleMeetingData, presetMeetingsList, presetEinkCards } from "./presetData";

const STORAGE_KEYS = {
  MEETINGS: "smartbadge_meetings_v4",
  ACTIVE_MEETING_ID: "smartbadge_active_meeting_id_v4",
  DEVICE_STATE: "smartbadge_device_state_v1",
  PENDING_SYNC_QUEUE: "smartbadge_sync_queue_v1",
  CUSTOM_EINK_CARDS: "smartbadge_eink_cards_v1",
  LAST_SYNC_TIME: "smartbadge_last_sync_time",
};

export function getStoredMeetings(): MeetingRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MEETINGS);
    if (!raw) {
      // Seed with initial preset meetings list
      saveStoredMeetings(presetMeetingsList);
      return presetMeetingsList;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      saveStoredMeetings(presetMeetingsList);
      return presetMeetingsList;
    }
    // Auto-migrate if corridor meeting is missing to ensure recent dates & corridor records are loaded
    const hasCorridor = parsed.some((m: any) => m.id === "rec-corridor-quick-sync");
    if (!hasCorridor) {
      saveStoredMeetings(presetMeetingsList);
      return presetMeetingsList;
    }
    return parsed;
  } catch (err) {
    console.error("Failed to load meetings from storage:", err);
    return presetMeetingsList;
  }
}

export function saveStoredMeetings(meetings: MeetingRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.MEETINGS, JSON.stringify(meetings));
    // Register change in sync queue
    enqueueSyncChange("update_meetings_batch");
  } catch (err) {
    console.error("Failed to save meetings:", err);
  }
}

export function getActiveMeetingId(): string {
  return localStorage.getItem(STORAGE_KEYS.ACTIVE_MEETING_ID) || sampleMeetingData.id;
}

export function setActiveMeetingId(id: string): void {
  localStorage.setItem(STORAGE_KEYS.ACTIVE_MEETING_ID, id);
}

export function getActiveMeeting(): MeetingRecord {
  const meetings = getStoredMeetings();
  const activeId = getActiveMeetingId();
  const found = meetings.find((m) => m.id === activeId);
  return found || meetings[0] || sampleMeetingData;
}

export function updateActiveMeeting(updater: (prev: MeetingRecord) => MeetingRecord): MeetingRecord {
  const meetings = getStoredMeetings();
  const activeId = getActiveMeetingId();
  let updatedMeeting: MeetingRecord = sampleMeetingData;

  const newMeetings = meetings.map((m) => {
    if (m.id === activeId) {
      updatedMeeting = updater(m);
      updatedMeeting.lastModified = new Date().toISOString();
      updatedMeeting.syncStatus = navigator.onLine ? "synced" : "offline_cached";
      return updatedMeeting;
    }
    return m;
  });

  saveStoredMeetings(newMeetings);
  return updatedMeeting;
}

export function createNewMeeting(title?: string): MeetingRecord {
  const newMeeting: MeetingRecord = {
    id: "meeting-" + Date.now(),
    title: title || `新工牌会议 · ${new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}`,
    date: new Date().toISOString().replace("T", " ").substring(0, 16),
    durationSec: 0,
    status: "recording",
    speakers: sampleMeetingData.speakers,
    transcripts: [],
    images: [],
    videoPrompts: sampleMeetingData.videoPrompts,
    selectedTemplateId: "standard_business",
    syncStatus: navigator.onLine ? "synced" : "offline_cached",
    lastModified: new Date().toISOString(),
  };

  const meetings = getStoredMeetings();
  const nextMeetings = [newMeeting, ...meetings];
  saveStoredMeetings(nextMeetings);
  setActiveMeetingId(newMeeting.id);
  return newMeeting;
}

export function deleteMeeting(id: string): void {
  const meetings = getStoredMeetings();
  const nextMeetings = meetings.filter((m) => m.id !== id);
  saveStoredMeetings(nextMeetings);
  if (getActiveMeetingId() === id) {
    if (nextMeetings.length > 0) {
      setActiveMeetingId(nextMeetings[0].id);
    }
  }
}

export function getDeviceState(): SmartBadgeDevice {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DEVICE_STATE);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.DEVICE_STATE, JSON.stringify(initialDevice));
      return initialDevice;
    }
    return JSON.parse(raw);
  } catch {
    return initialDevice;
  }
}

export function saveDeviceState(device: SmartBadgeDevice): void {
  try {
    localStorage.setItem(STORAGE_KEYS.DEVICE_STATE, JSON.stringify(device));
  } catch (err) {
    console.error("Failed to save device state:", err);
  }
}

export function getEinkCards(): EinkCardData[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_EINK_CARDS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_EINK_CARDS, JSON.stringify(presetEinkCards));
      return presetEinkCards;
    }
    return JSON.parse(raw);
  } catch {
    return presetEinkCards;
  }
}

export function saveEinkCards(cards: EinkCardData[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_EINK_CARDS, JSON.stringify(cards));
  } catch (err) {
    console.error("Failed to save eink cards:", err);
  }
}

// Sync queue management
export function enqueueSyncChange(actionType: string): void {
  try {
    const queue = JSON.parse(localStorage.getItem(STORAGE_KEYS.PENDING_SYNC_QUEUE) || "[]");
    queue.push({ actionType, timestamp: new Date().toISOString() });
    localStorage.setItem(STORAGE_KEYS.PENDING_SYNC_QUEUE, JSON.stringify(queue));
  } catch (err) {
    console.error("Enqueue error:", err);
  }
}

export function clearSyncQueue(): void {
  localStorage.setItem(STORAGE_KEYS.PENDING_SYNC_QUEUE, "[]");
  localStorage.setItem(STORAGE_KEYS.LAST_SYNC_TIME, new Date().toISOString());
}

export function getSyncStats(): SyncStats {
  const meetings = getStoredMeetings();
  const queue = JSON.parse(localStorage.getItem(STORAGE_KEYS.PENDING_SYNC_QUEUE) || "[]");
  const lastSyncTime = localStorage.getItem(STORAGE_KEYS.LAST_SYNC_TIME) || "刚刚";

  let usageBytes = 0;
  try {
    usageBytes = new Blob([JSON.stringify(localStorage)]).size;
  } catch {
    usageBytes = 1024 * 100;
  }

  return {
    lastSyncTime,
    pendingChangesCount: queue.length,
    storageUsageBytes: usageBytes,
    isOnline: typeof navigator !== "undefined" ? navigator.onLine : true,
    totalMeetingsCount: meetings.length,
  };
}
