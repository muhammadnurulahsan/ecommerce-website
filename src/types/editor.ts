export interface EditorPage {
  id: number;
  title: string;
  path: string;
  content: string;
  unpublishedContent: string;
  start: Date | null;
  end: Date | null;
  status: 'draft' | 'published';
}
