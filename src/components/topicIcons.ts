import { Briefcase, Building, Scale, ShieldAlert, ShoppingBag, Smartphone, Users } from 'lucide-react';
import type { ComponentType } from 'react';
import type { Category } from '@/data/legal';

export const TOPIC_ICONS: Record<Category, ComponentType<{ className?: string }>> = {
  work: Briefcase,
  threats: ShieldAlert,
  digital: Smartphone,
  consumer: ShoppingBag,
  land: Building,
  family: Users,
  rights: Scale,
};
