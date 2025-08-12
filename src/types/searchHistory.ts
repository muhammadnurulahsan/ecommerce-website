export interface SearchHistory {
  id: number;
  createdAt: string;
  keyword: string;
  resultsCount: number;
  lastSearchAt: string;
  hidden: boolean;
}
