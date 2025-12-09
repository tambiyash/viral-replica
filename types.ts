export enum AppStep {
  UPLOAD = 0,
  ANALYZE = 1,
  EDIT = 2,
  GENERATE = 3,
  EXPORT = 4,
}

export enum TextType {
  HOOK = 'HOOK',
  BODY = 'BODY',
  CTA = 'CTA',
  UNKNOWN = 'UNKNOWN',
}

export interface TextOverlay {
  id: string;
  text: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  type: TextType;
}

export interface Variation {
  id: string;
  title: string;
  angle: string;
  content: {
    [originalId: string]: string; // Maps original Overlay ID to new Text
  };
}

export interface VideoFile {
  file: File;
  url: string;
  duration: number;
}
