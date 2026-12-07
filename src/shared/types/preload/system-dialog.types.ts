import type {
  ModulesCapabilitySnapshot,
  ModulesStatusRequestOptions
} from '../../config/modules-capability.registry';
import type { SystemInfo } from '../ipc';
import type { TasksAiDecomposeResponse } from '../models/task';
import type { TabName } from '../ui';

export type PreloadUnsubscribe = () => void;

/**
 * Severity union for the `ui:show-toast` IPC channel (`showToast` and `onShowToast`),
 * aligned with `src/main/ipc/ai.ipc.ts` and `src/main/ipc/settings.ipc.ts`.
 */
export type UiToastSeverity = 'info' | 'success' | 'warning' | 'error';

export interface UiToastPayload {
  message: string;
  type?: UiToastSeverity;
  duration?: number;
}

/**
 * Payload shape for the `app:toast` IPC channel (`onAppToast`), kept separate
 * from `UiToastSeverity`.
 */
export interface AppToastPayload {
  message: string;
  type?: string;
  title?: string;
  duration?: number;
  [key: string]: any;
}

export interface DialogSessionFilter {
  archived?: boolean;
  trash?: boolean;
  date?: string;
  search?: string;
  [key: string]: any;
}

export interface DialogSessionRecord {
  id: number;
  name: string;
  message_count?: number;
  created_at: string;
  updated_at: string;
  is_pinned?: number;
  is_archived?: number;
  is_deleted?: number;
  deleted_at?: string | null;
  summary?: string | null;
  tags?: string | null;
  [key: string]: any;
}

export interface DialogMessageRecord {
  id: number;
  session_id: number;
  role: string;
  content: string;
  metadata?: string | Record<string, any> | null;
  created_at: string;
  [key: string]: any;
}

export interface SystemMetricsPayload {
  cpuLoad: number;
  memoryUsage: number;
  temperature: number;
  networkRx?: number;
  networkTx?: number;
  uptime: number;
  memoryUsedMb?: number;
  memoryTotalMb?: number;
  vramUsedMb?: number;
  vramTotalMb?: number;
  cpuTemperature?: number;
  gpuTemperature?: number;
  gpuLoad?: number;
  [key: string]: any;
}

export interface DbStatusPayload {
  mode?: string;
  engine?: string;
  storageStatus?: string;
  isSafeMode?: boolean;
  readOnly?: boolean;
  schemaVersion?: number;
  userNotice?: string;
  lastRecovery?: {
    quarantined?: boolean;
    reason?: string;
    quarantineDir?: string;
    timestamp?: string;
  } | null;
  capabilities?: {
    persistent: boolean;
    supportsTransactions: boolean;
    supportsRollback: boolean;
    supportsFts5: boolean;
    supportsForeignKeys: boolean;
    supportsSqlIndexes: boolean;
  };
  limitations?: string[];
  security?: {
    available?: boolean;
    backend?: string;
    secretsStorageMode?: string;
    unreadableKeysCount?: number;
  };
  [key: string]: any;
}

export interface ResetSystemResultPayload {
  success: boolean;
  mode?: 'app_data_and_config';
  clearModels?: boolean;
  removedTargets?: string[];
  preservedAssets?: string[];
  failedTargets?: Array<{ target: string; error: string }>;
  relaunched?: boolean;
  error?: string;
}

export interface PreloadDialogApi {
  dialogSearch: (
    query: string,
    limit?: number,
    filter?: { archived?: boolean; trash?: boolean }
  ) => Promise<DialogMessageRecord[]>;
  dialogBulkArchive: (
    ids: number[],
    archived: boolean
  ) => Promise<{ success: boolean; updatedCount?: number; error?: string }>;
  dialogMoveToTrash: (
    ids: number[]
  ) => Promise<{ success: boolean; updatedCount?: number; error?: string }>;
  dialogRestoreFromTrash: (
    ids: number[]
  ) => Promise<{ success: boolean; updatedCount?: number; error?: string }>;
  dialogPermanentDelete: (
    ids: number[]
  ) => Promise<{ success: boolean; deletedCount?: number; error?: string }>;
  dialogGetTrashConfig: () => Promise<{ retentionDays: number | null }>;
  dialogSetTrashConfig: (
    retentionDays: number | null
  ) => Promise<{ success: boolean; config?: { retentionDays: number | null }; error?: string }>;
  dialogRunTrashCleanup: () => Promise<{ success: boolean; deletedCount?: number; error?: string }>;
  dialogCreateSession: (name?: string) => Promise<DialogSessionRecord>;
  dialogGetSession: (id: number) => Promise<DialogSessionRecord | null>;
  dialogGetMessages: (id: number) => Promise<DialogMessageRecord[]>;
  dialogListSessions: (
    limit?: number,
    offset?: number,
    filter?: DialogSessionFilter
  ) => Promise<DialogSessionRecord[]>;
  dialogAddMessage: (
    sessionId: number,
    role: string,
    content: string,
    metadata?: Record<string, any> | string | null
  ) => Promise<DialogMessageRecord>;
  dialogUpdateSession: (
    id: number,
    data: Partial<DialogSessionRecord> & Record<string, any>
  ) => Promise<any>;
  dialogDeleteSession: (id: number) => Promise<any>;
  dialogDeleteMessage: (id: number) => Promise<any>;
  dialogGenerateSummary: (
    sessionId: number
  ) => Promise<string | { success: boolean; summary?: string; error?: string; [key: string]: any }>;
  dialogExportSession: (
    sessionId: number
  ) => Promise<{ success: boolean; filePath?: string; canceled?: boolean; error?: string }>;
}

export interface PreloadSystemApi {
  getSystemInfo: () => Promise<
    SystemInfo & { distro: string; cpu: string; usedMemory: number; [key: string]: any }
  >;
  getSystemMetrics: () => Promise<SystemMetricsPayload>;
  setEcoState: (state: string, reason?: string) => void;
  listFiles: () => Promise<string[]>;
  getModulesStatus: (options?: ModulesStatusRequestOptions) => Promise<ModulesCapabilitySnapshot>;
  quitApp: () => Promise<void>;
  windowMinimize: () => Promise<void>;
  windowMaximize: () => Promise<void>;
  windowClose: () => Promise<void>;
  isWindowFocused: () => Promise<boolean>;
  onFocusChanged: (callback: (focused: boolean) => void) => PreloadUnsubscribe;
  toggleFocus: () => Promise<void>;
  onUiNavigate: (callback: (tab: TabName | string) => void) => PreloadUnsubscribe;
  onUiStopAudio: (callback: () => void) => PreloadUnsubscribe;
  onUiTimerAction: (callback: (action: string, minutes?: number) => void) => PreloadUnsubscribe;
  savePerfConfig: (config: {
    targetFps: string;
    disableVsync: boolean;
  }) => Promise<{ success: boolean; error?: string }>;
  loadPerfConfig: () => Promise<{ targetFps: string; disableVsync: boolean; [key: string]: any }>;
  writeClipboard: (text: string) => Promise<boolean>;
  clipboard: {
    writeText: (text: string) => Promise<boolean>;
  };
  onAppLoadingProgress: (callback: (msg: string) => void) => PreloadUnsubscribe;
  onAppToast: (callback: (data: AppToastPayload) => void) => PreloadUnsubscribe;
  showToast: (
    message: string,
    type?: UiToastSeverity,
    duration?: number
  ) => Promise<{ success: boolean }>;
  onShowToast: (
    callback: (data: { message: string; type?: UiToastSeverity; duration?: number }) => void
  ) => PreloadUnsubscribe;
  onAppModulesLoaded: (callback: () => void) => PreloadUnsubscribe;
  getStorageInfo: () => Promise<{
    dataDir: string;
    isPortable: boolean;
    folders: Record<string, { path: string; sizeBytes: number; exists: boolean }>;
    appDataLegacyPath: string;
  }>;
  getDbStatus: () => Promise<DbStatusPayload>;
  openDataFolder: () => Promise<{ success: boolean; error?: string }>;
  resetSystem: (options?: { clearModels?: boolean }) => Promise<ResetSystemResultPayload>;
  exportDiagnostics: (
    options?: Record<string, any>
  ) => Promise<{ success: boolean; filePath?: string; canceled?: boolean; error?: string }>;
  exportDataArchive: () => Promise<{
    success: boolean;
    filePath?: string;
    sizeBytes?: number;
    entriesCount?: number;
    canceled?: boolean;
    error?: string;
  }>;
  getAppVersion: () => Promise<string>;
  checkForUpdates: () => Promise<{
    success: boolean;
    hasUpdate?: boolean;
    currentVersion?: string;
    latestVersion?: string;
    changelog?: string;
    downloadUrl?: string;
    error?: string;
  }>;
}

export interface PreloadTasksFilesApi {
  filesList: (dirPath?: string) => Promise<{
    success: boolean;
    currentPath?: string;
    files?: Array<{ name: string; isDirectory: boolean; path: string }>;
    error?: string;
  }>;
  filesRead: (filePath: string) => Promise<{ success: boolean; content?: string; error?: string }>;
  tasksList: () => Promise<any[]>;
  tasksSaveAll: (tasks: any[]) => Promise<boolean>;
  tasksCreate: (data: any) => Promise<any>;
  tasksComplete: (id: string) => Promise<boolean>;
  tasksDelete: (id: string) => Promise<any>;
  tasksUpsert: (task: any) => Promise<{ success: boolean; task?: any; error?: string }>;
  tasksBatchUpsert: (
    tasks: any[],
    source?: 'renderer' | 'ai_tool' | 'system'
  ) => Promise<{ success: boolean; tasks: any[]; failed: any[]; error?: string }>;
  tasksClearAll: () => Promise<{ success: boolean; error?: string }>;
  tasksAiDecompose: (data: { taskId: string; taskText: string }) => Promise<TasksAiDecomposeResponse>;
  onTasksChanged: (callback: (payload: any) => void) => PreloadUnsubscribe;
  settingsGetKey: (keyName: string) => Promise<{
    success: boolean;
    value?: string;
    status?: 'ok' | 'missing' | 'unreadable';
    storageMode?: string;
    isEncrypted?: boolean;
    warning?: string;
    error?: string;
    [key: string]: any;
  }>;
  settingsSetKey: (
    keyName: string,
    value: string
  ) => Promise<{
    success: boolean;
    storageMode?: string;
    isEncrypted?: boolean;
    warning?: string;
    error?: string;
    [key: string]: any;
  }>;
  settingsIsSafeStorageAvailable: () => Promise<{
    available: boolean;
    security?: Record<string, any>;
    [key: string]: any;
  }>;
}
