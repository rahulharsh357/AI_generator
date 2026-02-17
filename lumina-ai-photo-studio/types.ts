
export interface ImageHistoryItem {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
  type: 'generation' | 'edit';
}

export enum EditorTool {
  Generate = 'generate',
  Upscale = 'upscale',
  FaceEnhance = 'face_enhance',
  SkinFix = 'skin_fix',
  RemoveBG = 'remove_bg',
  ObjectRemove = 'object_remove',
  Transform = 'transform',
  Custom = 'custom'
}

export interface ToolConfig {
  id: EditorTool;
  label: string;
  icon: React.ReactNode;
  description: string;
  promptPrefix: string;
}
