import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'আমাদের যাত্রা | MyLaws',
  description:
    'প্রত্যেক নাগরিকের জন্য আইনি সহায়তা: MyLaws-এর ৬টি ফেজ, কোনটি তৈরি আছে, এরপর কী আসছে আর আমরা কোথায় যাচ্ছি।',
};

export default function RoadmapLayout({ children }: { children: ReactNode }) {
  return children;
}
