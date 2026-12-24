'use client';

/** The top of "আইন ও বিষয়": topic cards, and a simple view of one topic (questions, main laws, drafts). */
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, ChevronRight, FileText, MessageSquare, Search } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { TOPIC_ICONS } from '@/components/topicIcons';
import type { Provision } from '@/data/legal';
import { TOPICS, type Topic } from '@/data/topics';
import { DRAFT_CATALOG } from '@/lib/drafts';
import { getCachedProvision, registerProvisions } from '@/lib/provisionClientCache';
import { plainTitle, sectionLabel } from '@/lib/sectionLabel';

export function TopicCards() {
  const { t } = useApp();
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      {TOPICS.map((topic) => {
        const Icon = TOPIC_ICONS[topic.id];
        return (
          <li key={topic.id}>
            <Link
              href={`/sources?topic=${topic.id}`}
              className="group flex h-full items-center gap-3.5 rounded-2xl border border-border-light bg-surface-cardLight p-3.5 sm:p-4 sm:shadow-2xs transition-colors hover:border-accent-light"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent-light/10 text-accent-light" aria-hidden="true">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-bold leading-snug text-primary-light">{t(topic.title.bn, topic.title.en)}</span>
                <span className="mt-0.5 block font-hind text-base leading-relaxed text-secondary-light">{t(topic.summary.bn, topic.summary.en)}</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-accent-light transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** The topic's main laws, in order, read from the corpus through /api/sources. */
function useTopicLaws(topic: Topic): { laws: Provision[]; state: 'loading' | 'ready' | 'error' } {
  const [laws, setLaws] = useState<Provision[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  useEffect(() => {
    const fromCache = () => topic.lawIds.map((id) => getCachedProvision(id)).filter((p): p is Provision => Boolean(p));
    const cached = fromCache();
    if (cached.length === topic.lawIds.length) {
      setLaws(cached);
      setState('ready');
      return;
    }
    const controller = new AbortController();
    setLaws([]);
    setState('loading');
    fetch(`/api/sources?ids=${topic.lawIds.join(',')}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        registerProvisions(data.provisions);
        setLaws(fromCache());
        setState('ready');
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') setState('error');
      });
    return () => controller.abort();
  }, [topic]);
  return { laws, state };
}

const ROW =
  'group flex w-full items-center gap-3 rounded-xl border border-border-light bg-surface-cardLight px-4 py-3 text-left transition-colors hover:border-accent-light';

export function TopicView({
  topic,
  onOpenLaw,
  onSearchTopic,
}: {
  topic: Topic;
  onOpenLaw: (id: string) => void;
  onSearchTopic: () => void;
}) {
  const { lang, t, num } = useApp();
  const { laws, state } = useTopicLaws(topic);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const drafts = DRAFT_CATALOG.filter((d) => topic.draftIds.includes(d.id));

  // Move keyboard and screen-reader focus to the topic that was just opened.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [topic]);

  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <Link href="/sources" className="tap-target inline-flex items-center gap-1.5 font-hind text-base font-semibold text-accent-light hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('সব বিষয়', 'All topics')}
        </Link>
        <h1 ref={headingRef} tabIndex={-1} className="font-display text-3xl sm:text-4xl font-bold text-primary-light focus:outline-none">
          {t(topic.title.bn, topic.title.en)}
        </h1>
        <p className="font-hind text-base sm:text-lg text-secondary-light">{t(topic.summary.bn, topic.summary.en)}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 lg:gap-10">
        <section aria-labelledby="topic-questions" className="space-y-3">
          <h2 id="topic-questions" className="flex items-center gap-2 font-display text-xl font-bold text-primary-light">
            <MessageSquare className="h-5 w-5 text-accent-light" aria-hidden="true" />
            {t('সাধারণ প্রশ্ন', 'Common questions')}
          </h2>
          <p className="font-hind text-base text-secondary-light">{t('প্রশ্নে চাপ দিলে সহকারী উত্তর দেবে।', 'Tap a question and the assistant will answer it.')}</p>
          <ul className="space-y-2.5">
            {topic.questions.map((q) => (
              <li key={q.en}>
                <Link href={`/ask?prompt=${encodeURIComponent(t(q.bn, q.en))}`} className={ROW}>
                  <span className="min-w-0 flex-1 font-hind text-base text-primary-light">{t(q.bn, q.en)}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-accent-light" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-7">
          <section aria-labelledby="topic-laws" className="space-y-3">
            <h2 id="topic-laws" className="flex items-center gap-2 font-display text-xl font-bold text-primary-light">
              <BookOpen className="h-5 w-5 text-accent-light" aria-hidden="true" />
              {t('প্রধান আইন', 'Main laws')}
            </h2>
            {state !== 'ready' && (
              <p className="font-hind text-base text-secondary-light" role="status">
                {state === 'loading'
                  ? t('আইনের ধারাগুলো আনা হচ্ছে…', 'Loading the sections…')
                  : t('ধারাগুলো আনা যায়নি। ইন্টারনেট সংযোগ দেখে পাতাটি আবার খুলুন।', 'Could not load the sections. Check your connection and reopen the page.')}
              </p>
            )}
            <ul className="space-y-2.5">
              {laws.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => onOpenLaw(p.id)} className={ROW}>
                    <span className="min-w-0 flex-1">
                      <span className="block font-hind text-base font-semibold text-primary-light">{num(plainTitle(p.title[lang]))}</span>
                      <span className="block font-hind text-sm text-accent-light">
                        {num(p.act[lang])} · <span className="whitespace-nowrap">{num(sectionLabel(p.section, lang))}</span>
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-accent-light" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={onSearchTopic}
              className="tap-target inline-flex items-center gap-1.5 font-hind text-base font-semibold text-accent-light hover:underline"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {t('এই বিষয়ের সব ধারা দেখুন', 'See every section on this topic')}
            </button>
          </section>

          {drafts.length > 0 && (
            <section aria-labelledby="topic-drafts" className="space-y-3">
              <h2 id="topic-drafts" className="flex items-center gap-2 font-display text-xl font-bold text-primary-light">
                <FileText className="h-5 w-5 text-accent-light" aria-hidden="true" />
                {t('আবেদন তৈরি করুন', 'Prepare an application')}
              </h2>
              <ul className="space-y-2.5">
                {drafts.map((d) => (
                  <li key={d.id}>
                    <Link href={`/drafts?type=${d.id}`} className={ROW}>
                      <span className="min-w-0 flex-1 font-hind text-base font-semibold text-primary-light">{num(t(d.titleBn, d.titleEn))}</span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-accent-light" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
