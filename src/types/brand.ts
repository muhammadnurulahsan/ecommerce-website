import { Attachment } from './attachment';

export interface Brand {
  id: number;
  name: string;
  image?: Attachment;
}
