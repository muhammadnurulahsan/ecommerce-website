import { Roboto_Flex } from 'next/font/google';

export const roboto = Roboto_Flex({
  subsets: ['latin'],
  fallback: ['Helvetica', 'Arial', 'sans-serif'],
  variable: '--font-roboto',
});
