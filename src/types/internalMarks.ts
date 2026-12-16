export interface StdIM {
  nrollno: string;
  stname: string;
  euno: number;
  papercode: string;
  papername: string;
  maxmarks: number;
  marks?: number | string | null;
}

export type InternalMarksList = StdIM[];
