import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'আইন ও বিষয় | MyLaws',
  description: 'বিষয় ধরে সাধারণ প্রশ্ন, প্রধান আইন ও আবেদনের খসড়া দেখুন, অথবা আইনের ধারা খুঁজুন।',
};

export default function SourcesLayout({ children }: { children: ReactNode }) {
  return children;
}
