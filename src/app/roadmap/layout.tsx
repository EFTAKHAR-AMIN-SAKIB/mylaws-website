import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'আমাদের যাত্রা | MyLaws',
  description:
    'আইনের সাহায্য, সবার জন্য। MyLaws-এর ৬টা ধাপ: কোনটা এখনই ব্যবহার করা যায়, এখন কী নিয়ে কাজ চলছে, আর তারপর কী।',
};

export default function RoadmapLayout({ children }: { children: ReactNode }) {
  return children;
}
