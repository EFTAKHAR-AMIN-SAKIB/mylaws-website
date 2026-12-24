'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useApp } from '@/components/AppContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { TopicCards, TopicView } from '@/components/TopicBrowser';
import type { Category, Provision } from '@/data/legal';
import { CORPUS } from '@/data/corpusStats';
import { findTopic, TOPICS } from '@/data/topics';
import { registerProvisions } from '@/lib/provisionClientCache';
import { dateLabel, plainTitle, sectionLabel } from '@/lib/sectionLabel';
import { SourceDrawer } from '@/components/SourceDrawer';
import { Search } from 'lucide-react';
import { scrollBehavior } from '@/lib/motion';

/** Reads ?topic= inside its own Suspense boundary, so the rest of the page is still prerendered. */
function TopicParam({ onChange }: { onChange: (id: string | null) => void }) {
  const id = useSearchParams().get('topic');
  useEffect(() => onChange(id), [id, onChange]);
  return null;
}

export default function SourcesPage() {
  const { lang, t, num } = useApp();
  const [topicId, setTopicId] = useState<string | null>(null);
  const topic = findTopic(topicId);
  const searchRef = useRef<HTMLElement>(null);
  const [searchTerm, setSearchTerm] = useState('');
  // Nothing is listed until the reader searches or picks a filter: the first page of the whole library is
  // only the "short title" sections of unrelated Acts.
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all' | null>(null);
  const [activeSourceId, setActiveSourceId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 24;

  const categories: Array<{ id: Category | 'all'; label: string }> = [
    { id: 'all', label: t('সব বিষয়', 'All topics') },
    ...TOPICS.map((item) => ({ id: item.id, label: t(item.title.bn, item.title.en) })),
  ];

  // The tab title follows the open topic and the language. Next puts the static title (layout.tsx) back when
  // its metadata arrives late or the URL changes, so it is set again whenever that happens.
  const pageTitle = `${topic ? t(topic.title.bn, topic.title.en) : t('আইন ও বিষয়', 'Laws & Topics')} | MyLaws`;
  useEffect(() => {
    const apply = () => {
      if (document.title !== pageTitle) document.title = pageTitle;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [pageTitle]);

  const handleCategoryChange = (cat: Category | 'all') => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const searchCategory = useCallback((cat: Category) => {
    setSearchTerm('');
    setSelectedCategory(cat);
    setCurrentPage(1);
    searchRef.current?.scrollIntoView({ behavior: scrollBehavior() });
  }, []);

  const changePage = (page: number) => {
    setCurrentPage(page);
    searchRef.current?.scrollIntoView({ behavior: scrollBehavior() });
  };

  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  // Server-side search & pagination over the verified corpus (/api/sources). The browser downloads one
  // page of results instead of the whole ~10 MB corpus.
  const [paginatedProvisions, setPaginatedProvisions] = useState<Provision[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const listing = selectedCategory !== null || debouncedTerm !== '';

  useEffect(() => {
    const id = setTimeout(() => setDebouncedTerm(searchTerm.trim()), 300);
    return () => clearTimeout(id);
  }, [searchTerm]);

  useEffect(() => {
    if (!listing) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(currentPage), pageSize: String(PAGE_SIZE) });
    if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory);
    if (debouncedTerm) params.set('q', debouncedTerm);
    setLoading(true);
    setLoadError(false);
    fetch(`/api/sources?${params.toString()}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        const list: Provision[] = Array.isArray(data.provisions) ? data.provisions : [];
        registerProvisions(list);
        setPaginatedProvisions(list);
        setTotalMatches(typeof data.total === 'number' ? data.total : list.length);
        setLoading(false);
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setLoadError(true);
        setLoading(false);
      });
    return () => controller.abort();
  }, [listing, currentPage, selectedCategory, debouncedTerm]);

  const totalPages = Math.ceil(totalMatches / PAGE_SIZE) || 1;
  const firstShown = (currentPage - 1) * PAGE_SIZE + 1;
  const lastShown = Math.min(currentPage * PAGE_SIZE, totalMatches);
  const pageLabel = t(num(`পৃষ্ঠা ${currentPage} / ${totalPages}`), `Page ${currentPage} of ${totalPages}`);

  return (
    <div className="min-h-screen flex flex-col bg-bg-light text-primary-light transition-colors bg-parchment-grid">
      <Suspense fallback={null}>
        <TopicParam onChange={setTopicId} />
      </Suspense>
      <Header />

      <main className="flex-1 py-8 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {topic ? (
          <TopicView topic={topic} onOpenLaw={setActiveSourceId} onSearchTopic={() => searchCategory(topic.id)} />
        ) : (
          <div className="space-y-6">
            <div className="space-y-2 max-w-3xl">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-primary-light">{t('আইন ও বিষয়', 'Laws & Topics')}</h1>
              <p className="font-hind text-base sm:text-lg text-secondary-light">
                {t('আপনার সমস্যার বিষয়টি বেছে নিন।', 'Choose the topic that fits your problem.')}
              </p>
            </div>
            <TopicCards />
          </div>
        )}

        {/* Detailed search, for people who want the text of the law */}
        <section ref={searchRef} aria-labelledby="law-search-title" className="mt-12 sm:mt-16 space-y-5 border-t border-border-light pt-8 sm:pt-10 scroll-mt-16">
          <div className="space-y-2 max-w-3xl">
            <h2 id="law-search-title" className="font-display text-2xl sm:text-3xl font-bold text-primary-light">
              {t('বিস্তারিত আইন খোঁজ', 'Detailed law search')}
            </h2>
            <p className="font-hind text-base text-secondary-light">
              {t(
                `শিক্ষার্থী, আইনজীবী ও যারা আইনের মূল পাঠ পড়তে চান, তাদের জন্য। এখানে ${num(CORPUS.actsBn)}টি আইনের বাছাই করা ${num(CORPUS.provisionsBn)}টি ধারা আছে, বাংলাদেশের সব আইন নয়।`,
                `For students, lawyers and anyone who wants the text itself. It holds ${CORPUS.provisionsEn} selected sections from ${CORPUS.actsEn} Acts, not every law of Bangladesh.`
              )}
            </p>
          </div>

          {/* Filter and Search Bar */}
          <div className="flex flex-col-reverse gap-4">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 max-w-full flex-nowrap sm:flex-wrap">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={selectedCategory === c.id}
                  onClick={() => handleCategoryChange(c.id)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-lg text-sm font-medium transition-colors shrink-0 active-press whitespace-nowrap ${
                    selectedCategory === c.id
                      ? 'bg-accent-light text-surface-light dark:bg-accent-dark dark:text-bg-dark font-semibold'
                      : 'hover-brown bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark text-secondary-light dark:text-secondary-dark'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="relative w-full max-w-2xl">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-secondary-light/60 dark:text-secondary-dark/60" />
              <input
                type="search"
                aria-label={t('আইন বা ধারা খুঁজুন', 'Search laws and sections')}
                placeholder={t('যেমন: মজুরি, দেনমোহর, ধারা ৩৭৯', 'For example: wages, dower, section 379')}
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full min-h-[48px] text-base rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark pl-11 pr-3.5 py-2.5 text-primary-light dark:text-primary-dark focus:border-accent-light dark:focus:border-accent-dark"
              />
            </div>
          </div>

          {/* Pagination Summary */}
          {listing && !loading && !loadError && totalMatches > 0 && (
          <div className="flex items-center justify-between gap-3 text-sm text-secondary-light dark:text-secondary-dark px-1">
            <span>
              {t(
                num(`মোট ${totalMatches}টি ধারার মধ্যে ${firstShown}–${lastShown} দেখানো হচ্ছে`),
                `Showing ${firstShown}–${lastShown} of ${totalMatches} sections`
              )}
            </span>
            {totalPages > 1 && (
              <span className="shrink-0">{pageLabel}</span>
            )}
          </div>
          )}

          {listing && (loading || loadError || paginatedProvisions.length === 0) && (
            <p className="py-6 text-center text-sm text-secondary-light dark:text-secondary-dark" role="status" aria-live="polite">
              {loading
                ? t('আইনের ধারাগুলো লোড হচ্ছে…', 'Loading law sections…')
                : loadError
                  ? t('ইন্টারনেট সংযোগে সমস্যা হয়েছে। একটু পরে আবার চেষ্টা করুন।', 'Could not load sections. Please check your connection and try again.')
                  : t('এই শব্দে কোনো ধারা পাওয়া যায়নি। অন্য সহজ শব্দে খুঁজে দেখুন।', 'No sections match. Try a simpler word.')}
            </p>
          )}

          {/* Provisions Grid */}
          {listing && (
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${loading ? 'opacity-60' : ''}`}>
            {paginatedProvisions.map((p) => (
              <div
                key={p.id}
                onClick={() => setActiveSourceId(p.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveSourceId(p.id);
                  }
                }}
                role="button"
                tabIndex={0}
                className="hover-brown p-5 rounded-2xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark hover:border-accent-light/50 dark:hover:border-accent-dark/50 transition-all cursor-pointer flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-sm text-accent-light dark:text-accent-dark font-medium">
                    <span className="min-w-0 truncate">{num(p.act[lang])}</span>
                    <span className="max-w-[55%] shrink-0 truncate rounded bg-accent-light/10 px-1.5 py-0.5">
                      {num(sectionLabel(p.section, lang))}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-primary-light dark:text-primary-dark line-clamp-2">
                    {num(plainTitle(p.title[lang]))}
                  </h3>

                  <p className="text-xs font-serif italic text-secondary-light dark:text-secondary-dark border-l-2 border-accent-light dark:border-accent-dark pl-2 line-clamp-3">
                    &ldquo;{p.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-2 border-t border-border-light/40 dark:border-border-dark/40 flex items-center justify-between text-xs text-secondary-light dark:text-secondary-dark">
                  <span>{t('সংগ্রহ: ', 'Retrieved: ')}{num(dateLabel(p.checkedOn, lang))}</span>
                  <span className="font-semibold text-accent-light dark:text-accent-dark hover:underline">
                    {t('পড়ুন →', 'Read →')}
                  </span>
                </div>
              </div>
            ))}
          </div>
          )}

          {/* Pagination Controls */}
          {listing && totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-6 pb-2">
              <button
                type="button"
                onClick={() => changePage(Math.max(currentPage - 1, 1))}
                disabled={currentPage === 1}
                className="min-h-[44px] shrink-0 px-4 py-2 rounded-xl text-sm font-medium border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark disabled:opacity-40 disabled:cursor-not-allowed hover:border-accent-light transition-colors"
              >
                {t('← আগের', '← Previous')}
              </button>
              <span className="text-sm text-secondary-light dark:text-secondary-dark px-1 text-center">
                {pageLabel}
              </span>
              <button
                type="button"
                onClick={() => changePage(Math.min(currentPage + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="min-h-[44px] shrink-0 px-4 py-2 rounded-xl text-sm font-medium border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark disabled:opacity-40 disabled:cursor-not-allowed hover:border-accent-light transition-colors"
              >
                {t('পরের →', 'Next →')}
              </button>
            </div>
          )}

          <p className="max-w-3xl font-hind text-sm text-secondary-light">
            {t(
              'ধারার পাঠ সরকারি সাইট bdlaws.minlaw.gov.bd থেকে নেওয়া; কবে নেওয়া হয়েছে তা প্রতিটি ধারায় লেখা আছে। কিছু ধারা এখনো মিলিয়ে দেখা হচ্ছে। পার্থক্য পেলে সরকারি সাইটের পাঠই চূড়ান্ত।',
              'Section texts come from the official site bdlaws.minlaw.gov.bd, and each shows the date it was taken. Some are still being re-checked. If you see a difference, the official site is the authority.'
            )}
          </p>
        </section>
      </main>

      {/* Source Modal */}
      <SourceDrawer
        sourceId={activeSourceId}
        onClose={() => setActiveSourceId(null)}
      />

      <Footer />
    </div>
  );
}
