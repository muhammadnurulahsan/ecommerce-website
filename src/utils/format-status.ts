import { upperFirst } from './specific/upperFirst';

export const formatStatus = (status: string | undefined): string =>
  status ? upperFirst(status?.toLowerCase().split('_').join(' ')) : '';
