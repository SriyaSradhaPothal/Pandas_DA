
export enum DatasetType {
  TITANIC = 'Titanic Dataset',
  HOUSE_PRICES = 'House Prices Dataset',
  STUDENTS = 'Students Performance Dataset'
}

export interface DataColumn {
  name: string;
  type: 'numeric' | 'categorical' | 'datetime';
  missingCount: number;
}

export interface CleaningStep {
  id: string;
  action: string;
  description: string;
  pythonCode: string;
  applied: boolean;
}

export interface DataRow {
  [key: string]: any;
}

export interface DatasetState {
  name: DatasetType;
  rawRows: DataRow[];
  cleanedRows: DataRow[];
  columns: DataColumn[];
  history: CleaningStep[];
}
