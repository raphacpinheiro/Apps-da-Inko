export interface Panel {
  id: string;
  description: string;
  dialogue: string;
  notes: string;
  references: string; // New field for reference links
}

export interface Page {
  id: string;
  pageNumber: number;
  title: string; // New field for Page title
  panels: Panel[];
}

export interface Script {
  id: string;
  title: string;
  author: string;
  pages: Page[];
}

export enum AIActionType {
  SUGGEST_DIALOGUE = 'SUGGEST_DIALOGUE',
  DESCRIBE_SCENE = 'DESCRIBE_SCENE',
  FIX_GRAMMAR = 'FIX_GRAMMAR'
}