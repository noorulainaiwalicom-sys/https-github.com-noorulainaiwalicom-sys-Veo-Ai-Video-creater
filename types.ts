export interface VideoState {
  isLoading: boolean;
  videoUrl: string | null;
  error: string | null;
  statusMessage: string;
}

export interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

declare global {
  interface Window {
    aistudio?: AIStudio;
  }
}

export enum AspectRatio {
  LANDSCAPE = '16:9',
  PORTRAIT = '9:16',
}

export enum Resolution {
  HD = '720p',
  FHD = '1080p',
}