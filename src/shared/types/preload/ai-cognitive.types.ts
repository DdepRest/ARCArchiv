import type { LongTermMemoryEntry, MemoryCategory } from '../memory';
import type {
  Artifact,
  CoherenceRecord,
  Decision,
  DecisionStatusType,
  MetricSource,
  Objective,
  ObjectiveOwner,
  Outcome,
  PredictionNode
} from '../objective';
import type { ToolDefinition, ToolResult } from '../tools';
import type { PreloadUnsubscribe } from './system-dialog.types';

export interface AiChunkEventPayload {
  chunk: string;
  done: boolean;
  reqId: string;
  [key: string]: any;
}

export interface AiProviderConfig {
  id: string;
  name: string;
  type: 'local' | 'cloud' | string;
  endpoint?: string;
  apiKey?: string;
  baseUrl?: string;
  model: string;
  enabled?: boolean;
  priority?: number;
  [key: string]: any;
}

export type SkillRecord = any;
export type MacroSummaryRecord = Record<string, any>;

export interface PreloadAiApi {
  aiRequest: (
    text: string,
    context: any[],
    reqId: string,
    settings?: any
  ) => Promise<any>;
  abortAiRequest: () => Promise<{ success: boolean; [key: string]: any }>;
  aiPrefillPartial: (payload: {
    partialText: string;
    context?: any[];
    settings?: any;
    utteranceId?: string;
  }) => Promise<any>;
  aiCancelPrefill: (reason?: string) => Promise<{ success: boolean; [key: string]: any }>;
  getAiPrefillStats: () => Promise<any>;
  getLlmCacheStats: () => Promise<{
    count: number;
    sizeBytes: number;
    oldestCreatedAt: number | null;
    [key: string]: any;
  }>;
  clearLlmCache: () => Promise<any>;
  onAiChunk: (callback: (data: AiChunkEventPayload) => void) => PreloadUnsubscribe;
  onAiRouteInfo: (
    callback: (data: {
      reqId: string;
      modelName: string;
      target: 'local' | 'cloud';
      cause: string;
      [key: string]: any;
    }) => void
  ) => PreloadUnsubscribe;
  onAiTextCorrected: (
    callback: (data: { originalText: string; correctedText: string }) => void
  ) => PreloadUnsubscribe;
  getAiProviders: () => Promise<any[]>;
  getQuarantinedAiProviders: () => Promise<
    Array<{ id: string; name: string; quarantineUntil: number }>
  >;
  resetAiProviderHealth: (id: string) => Promise<{ success: boolean; [key: string]: any }>;
  saveAiProvider: (
    provider: any
  ) => Promise<{ success: boolean; storageMode?: string; error?: string; [key: string]: any }>;
  deleteAiProvider: (id: string) => Promise<{ success: boolean; error?: string }>;
  testAiConnection: (provider: any) => Promise<{ success: boolean; error?: string }>;
  getAvailableModels: (provider: any) => Promise<{ models: string[] }>;
  scanFreeLlm: (host?: string) => Promise<{
    found: boolean;
    host?: string;
    port?: number;
    baseUrl?: string;
    endpoint?: string;
    models?: string[];
    latencyMs?: number;
    error?: string;
  }>;
  checkBuiltinModel: (modelName?: string) => Promise<boolean>;
  downloadBuiltinModel: (
    modelName?: string,
    force?: boolean
  ) => Promise<{ success: boolean; error?: string }>;
  cancelBuiltinModelDownload: () => Promise<{ success: boolean; [key: string]: any }>;
  initializeBuiltinModel: (modelName?: string, settings?: any) => Promise<boolean>;
  forceUnloadAiModel: () => Promise<{ success: boolean }>;
  testBuiltinModel: (
    modelName?: string,
    promptText?: string,
    maxTokens?: number
  ) => Promise<string>;
  checkOllamaOnline: () => Promise<{ online: boolean }>;
  logDialog: (
    userText: string,
    arcResponse: string,
    details?: any
  ) => Promise<{ success: boolean; error?: string; [key: string]: any }>;
  analyzeScreenVision: () => Promise<
    string | { success: boolean; text?: string; error?: string }
  >;
  analyzeVision: (payload?: {
    imageBase64?: string;
    mimeType?: string;
    prompt?: string;
  }) => Promise<string | { success: boolean; text?: string; model?: string; error?: string }>;
  classifyCommand: (text: string, settings?: any) => Promise<string | null>;
  onModelDownloadProgress: (
    callback: (data: {
      bytes_done: number;
      total_bytes: number;
      filename: string;
      error?: string;
      [key: string]: any;
    }) => void
  ) => PreloadUnsubscribe;
  onLlmFallbackRequired: (
    callback: (data: {
      modelName: string;
      sizeBytes: number;
      reason: string;
      timeoutMs: number;
    }) => void
  ) => PreloadUnsubscribe;
  approveLlmFallback: () => Promise<{ success: boolean; message?: string; [key: string]: any }>;
  rejectLlmFallback: () => Promise<{ success: boolean; message?: string; [key: string]: any }>;
  getActiveModelDownload: () => Promise<{
    modelName: string;
    loadedBytes: number;
    totalBytes: number;
    [key: string]: any;
  } | null>;
  cancelBuiltinDownload: () => Promise<{ success: boolean; [key: string]: any }>;
  resetHfCooldown: () => Promise<{ success: boolean; [key: string]: any }>;
  onHfCooldownTick: (
    callback: (data: { remainingSeconds: number }) => void
  ) => PreloadUnsubscribe;
  onAiModelLoading: (
    callback: (data: { modelName: string; status: 'loading' | 'ready' | 'error' }) => void
  ) => PreloadUnsubscribe;
  getMultimodalModel: () => Promise<{ model: string; hasKey: boolean }>;
}

export interface PreloadMemorySkillsApi {
  memoryGetAll: () => Promise<Array<LongTermMemoryEntry & Record<string, any>>>;
  memorySearch: (
    query: string,
    category?: MemoryCategory | 'all' | string
  ) => Promise<Array<LongTermMemoryEntry & Record<string, any>>>;
  memoryGetByKey: (key: string) => Promise<(LongTermMemoryEntry & Record<string, any>) | null>;
  memoryDelete: (id: string) => Promise<{ success: boolean }>;
  memoryUpdate: (
    id: string,
    updates: any
  ) => Promise<{ success: boolean; error?: string }>;
  memoryCreate: (
    entry: any
  ) => Promise<{ success: boolean; entry?: any }>;
  memoryImport: (
    items: any[]
  ) => Promise<{ success: boolean; importedCount?: number; error?: string; [key: string]: any }>;
  memoryClearAll: () => Promise<{ success: boolean }>;
  memoryGetStats: () => Promise<{
    totalEntries: number;
    vectorCount: number;
    categories: Record<string, number>;
    recentBehaviorCount: number;
  }>;
  toolsList: () => Promise<Array<ToolDefinition & Record<string, any>>>;
  toolsExecute: (name: string, params: any) => Promise<ToolResult>;
  skillsList: () => Promise<SkillRecord[]>;
  skillsToggle: (id: string) => Promise<boolean>;
  skillsUpdateTriggers: (id: string, triggers: string[]) => Promise<boolean>;
  skillsAddTrigger: (id: string, phrase: string) => Promise<boolean>;
  skillsRemoveTrigger: (id: string, phrase: string) => Promise<boolean>;
  skillsReset: (id: string) => Promise<boolean>;
  skillsClone: (id: string) => Promise<boolean>;
  skillsCreate: () => Promise<string>;
  launcherGetFolders: () => Promise<string[]>;
  launcherAddFolder: () => Promise<string | null>;
  launcherRemoveFolder: (path: string) => Promise<boolean>;
  launcherRefreshIndex: () => Promise<{
    success: boolean;
    indexed?: number;
    folders?: number;
    elapsedMs?: number;
    note?: 'no_folders';
    error?: string;
  }>;
  launcherSearch: (payload: { query: string; limit?: number }) => Promise<{
    results: Array<{
      name: string;
      path: string;
      type: 'exe' | 'lnk' | 'bat' | 'cmd';
      folder: string;
    }>;
  }>;
  launcherLaunch: (targetPath: string) => Promise<{ success: boolean; error?: string }>;
  macrosList: () => Promise<MacroSummaryRecord[]>;
  macrosSave: (id: string, data: any) => Promise<any>;
  macrosLoad: (id: string) => Promise<any>;
  macrosDelete: (id: string) => Promise<any>;
  macrosExecute: (id: string) => Promise<any>;
  onApprovalRequest: (
    callback: (data: {
      id: string;
      actionType: string;
      target: string;
      reason?: string;
      metadata?: any;
    }) => void
  ) => PreloadUnsubscribe;
  respondApproval: (
    idOrPayload: string | { id: string; approved: boolean },
    approved?: boolean
  ) => Promise<{ success: boolean; error?: string }>;
}

export interface PreloadObjectivesApi {
  objectiveGetAll: () => Promise<Array<Objective & Record<string, any>>>;
  objectiveGetEntropyState: () => Promise<{
    entropy: number;
    state: string;
    autoApprove: boolean;
  }>;
  objectiveSetAutoApprove: (data: { autoApprove: boolean }) => Promise<boolean>;
  objectiveCreate: (data: {
    title: string;
    description: string;
    owner: ObjectiveOwner | string;
    priority: number;
    deadline?: string;
  }) => Promise<Objective & Record<string, any>>;
  objectiveAddOutcome: (data: {
    objectiveId: string;
    title: string;
    metricName: string;
    metricSource: MetricSource | any;
    baseline: number;
    target: number;
  }) => Promise<Outcome & Record<string, any>>;
  objectiveGetGraph: () => Promise<{ nodes: any[]; links: any[] }>;
  objectiveDecompose: (data: {
    objectiveId: string;
    taskDescriptionText: string;
  }) => Promise<any>;
  objectiveDecomposeDraft: (data: {
    objectiveId: string;
    taskDescriptionText?: string;
  }) => Promise<any>;
  objectiveGetPendingDraft: (data: {
    objectiveId: string;
  }) => Promise<{ success: boolean; draft: any | null }>;
  objectiveApproveDraft: (data: { objectiveId: string; draft?: any }) => Promise<any>;
  objectiveUpdateOutcomeValue: (data: {
    outcomeId: string;
    currentValue: number;
  }) => Promise<boolean>;
  objectiveAddDependency: (data: {
    parentId: string;
    childId: string;
    weight: number;
  }) => Promise<boolean>;
  objectiveEvaluateHealth: (
    objectiveId: string
  ) => Promise<{ confidence: number; is_off_trajectory: boolean }>;
  objectiveGenerateRouteMap: (objectiveId: string) => Promise<any>;
  objectiveApproveRoute: (data: { objectiveId: string; changes?: any }) => Promise<any>;
  objectiveModifyRoute: (data: { objectiveId: string; changes: any }) => Promise<any>;
  objectiveDeclineRoute: (data: { objectiveId: string }) => Promise<any>;
  objectiveRollback: (data: {
    objectiveId: string;
  }) => Promise<{
    success: boolean;
    rolledBackActions: number;
    skippedActions: number;
    errors: string[];
  }>;
  objectiveSaveLayout: (data: { objectiveId: string; layout: any }) => Promise<any>;
  onRollbackProgress: (
    callback: (val: { current: number; total: number; message: string; [key: string]: any }) => void
  ) => PreloadUnsubscribe;
  decisionGetAll: () => Promise<Array<Decision & Record<string, any>>>;
  decisionCreate: (data: {
    objectiveId: string | null;
    title: string;
    rationale: string;
  }) => Promise<Decision & Record<string, any>>;
  decisionUpdateStatus: (data: {
    id: string;
    status: DecisionStatusType | string;
  }) => Promise<boolean>;
  decisionGetArtifacts: () => Promise<Array<Artifact & Record<string, any>>>;
  decisionGetPredictionNodes: () => Promise<Array<PredictionNode & Record<string, any>>>;
  decisionGetCoherenceHistory: (
    limit?: number
  ) => Promise<Array<CoherenceRecord & Record<string, any>>>;
}
