'use client';

import React from 'react';
import { AudioLines, MessageSquareText } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import type { AskMode } from '@/lib/agent/talkStorage';

/** Chat | Agent, at the top of /ask. Two radio buttons to a screen reader: one is always chosen. */
export function ModeSwitch({ mode, onChange }: { mode: AskMode; onChange: (mode: AskMode) => void }) {
  const { t } = useApp();
  const options = [
    { id: 'chat' as const, icon: MessageSquareText, label: t('চ্যাট', 'Chat') },
    { id: 'agent' as const, icon: AudioLines, label: t('এজেন্ট', 'Agent') },
  ];
  return (
    <div
      role="radiogroup"
      aria-label={t('কীভাবে সাহায্য চান', 'How you want help')}
      data-testid="ask-mode"
      className="relative mx-auto grid w-full max-w-[17rem] grid-cols-2 rounded-full border border-chat-line bg-chat-soft p-1"
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-chat-ink shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          mode === 'agent' ? 'translate-x-full' : ''
        }`}
      />
      {options.map(({ id, icon: Icon, label }) => (
        <label
          key={id}
          className={`relative flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full font-hind text-base font-semibold transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#825A23] ${
            mode === id ? 'text-white' : 'text-chat-ink hover:text-[#825A23]'
          }`}
        >
          <input type="radio" name="ask-mode" value={id} checked={mode === id} onChange={() => onChange(id)} className="sr-only" />
          <Icon className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
          {label}
        </label>
      ))}
    </div>
  );
}
