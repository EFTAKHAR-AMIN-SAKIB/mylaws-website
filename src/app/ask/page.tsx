'use client';

import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import { timeLabel } from '@/lib/sectionLabel';
import { useApp } from '@/components/AppContext';
import { useAuth } from '@/components/AuthContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Checklist } from '@/components/Checklist';
import { SourceDrawer } from '@/components/SourceDrawer';
import { SourceChipLabel } from '@/components/SourceChipLabel';
import { OfficeModal } from '@/components/OfficeModal';
import { QuotaExceededModal } from '@/components/QuotaExceededModal';
import type {
  AnswerRequest,
  AnswerResult,
  AnswerStatus,
  FactValue,
  ClarificationQuestion,
  ChatHistoryMessage,
} from '@/types/contracts';
import type { SavedUserQuery } from '@/lib/userDb';
import { detectInputLanguage } from '@/lib/text';
import { detectDraftType, DRAFT_CATALOG } from '@/lib/drafts';
import { registerProvisions } from '@/lib/provisionClientCache';
import { FormattedMessageText } from '@/components/FormattedMessageText';
import { TypewriterText } from '@/components/TypewriterText';
import { LegalReasoningIndicator } from '@/components/LegalReasoningIndicator';
import {
  saveConversation,
  findStoredConversation,
  getActiveConversation,
  getActiveConversationId,
  setActiveConversationId,
  clearActiveConversationSession,
  getStoredConversations,
  deleteStoredConversation,
  clearAllStoredConversations,
  type StoredConversation,
} from '@/lib/conversations';
import {
  Send,
  Loader2,
  AlertCircle,
  HelpCircle,
  Shield,
  Sparkles,
  Info,
  ArrowRight,
  BookOpen,
  ListOrdered,
  Cpu,
  BookmarkCheck,
  FileText,
  Languages,
  History,
  X,
  Clock,
  User,
  MessageSquare,
  CornerDownRight,
  CheckCircle2,
  ArrowUp,
  ChevronDown,
  Layers,
  Plus,
  Scale,
  Phone,
  MapPin,
  Copy,
  Check,
  Laptop,
  Cloud,
  Trash2,
  CheckSquare,
  Square,
  ShieldAlert,
  ShieldCheck,
  Trash,
  AlertTriangle,
} from 'lucide-react';
import { answerTextClass } from '@/lib/answerTextClass';
import { scrollBehavior } from '@/lib/motion';
import { extractDraftFacts } from '@/lib/draftFactExtractor';
import { clearPendingQuestion, readPendingQuestion, savePendingQuestion } from '@/lib/pendingQuestion';
import { urgentKind, type UrgentKind } from '@/lib/emergency';
import { UrgentHelp } from '@/components/UrgentHelp';
import {
  getOrCreateGuestDeviceId,
  isGuestLimitReachedToday,
  markGuestLimitReachedToday,
} from '@/lib/guestDevice';

export interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  result?: AnswerResult;
  error?: string;
}

// Reads the URL query inside its own Suspense boundary. Calling useSearchParams() in AskContent itself made
// Next.js render the whole page on the client only (an empty div in the HTML until the JS ran).
function SearchParamsBridge({ onChange }: { onChange: (params: URLSearchParams) => void }) {
  const params = useSearchParams();
  useEffect(() => {
    onChange(new URLSearchParams(params.toString()));
  }, [params, onChange]);
  return null;
}

function AskContent() {
  const { lang, setLang, t, num, saveHistory, setSaveHistory } = useApp();
  const { user, loading: authLoading, quota, setQuota, openAuthModal, getIdToken } = useAuth();
  // Set when a question is asked before Firebase has said whether anyone is signed in.
  const askedWhileAuthLoadingRef = useRef(false);
  const signInToContinueMessage = () =>
    t(
      'আরও প্রশ্ন জিজ্ঞাসা করতে অনুগ্রহ করে লগইন করুন বা একটি ফ্রি অ্যাকাউন্ট তৈরি করুন। সাইন ইন করার সাথে সাথেই আপনার প্রশ্নটির উত্তর দেওয়া হবে।',
      'Please sign in or create a free account to continue asking questions. Your question is saved and will be answered right after you sign in.'
    );
  // null until SearchParamsBridge has read the URL; the URL effects below wait for it.
  const [searchParams, setSearchParams] = useState<URLSearchParams | null>(null);
  const router = useRouter();

  // Chat message stream
  const [chatTurns, setChatTurns] = useState<ChatTurn[]>([]);
  // Every answer carries the verified provisions it relied on; keep them in the browser store so source
  // pills and the source drawer work without shipping the whole corpus to the client.
  for (const turn of chatTurns) {
    if (turn.result?.relevantProvisions) registerProvisions(turn.result.relevantProvisions);
  }
  const [input, setInput] = useState('');
  // A short glow on the composer when a suggested question fills it, so the eye follows the text.
  const [composerFlash, setComposerFlash] = useState(false);
  const composerFlashTimerRef = useRef<number | null>(null);
  const [status, setStatus] = useState<AnswerStatus>('ready');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [selectedOfficeId, setSelectedOfficeId] = useState<string | null>(null);
  const [streamingTurnId, setStreamingTurnId] = useState<string | null>(null);
  const [streamingStage, setStreamingStage] = useState<'understanding' | 'meaning' | 'done'>('done');

  // History state & privacy deletion
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyTab, setHistoryTab] = useState<'local' | 'cloud'>('local');
  const [localConversations, setLocalConversations] = useState<StoredConversation[]>([]);
  const [historyItems, setHistoryItems] = useState<SavedUserQuery[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmWipe, setShowConfirmWipe] = useState(false);
  const [privacyMessage, setPrivacyMessage] = useState<string | null>(null);
  const [quotaModalOpen, setQuotaModalOpen] = useState(false);
  // 999 or self-harm guidance for the last message. blocked: why it could not be answered now, said under the
  // guidance instead of a sign-in or quota pop-up over it.
  const [urgentHelp, setUrgentHelp] = useState<{
    kind: UrgentKind;
    language: 'bn' | 'en';
    blocked?: AnswerResult['blockedReason'];
  } | null>(null);
  const urgentHelpRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (urgentHelp) urgentHelpRef.current?.scrollIntoView({ block: 'center', behavior: scrollBehavior() });
  }, [urgentHelp]);

  // Clarification answers keyed by fieldId
  const [clarificationAnswers, setClarificationAnswers] = useState<Record<string, string>>({});
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [copiedTurnId, setCopiedTurnId] = useState<string | null>(null);
  const [translatedTurns, setTranslatedTurns] = useState<
    Record<
      string,
      {
        isTranslated: boolean;
        isLoading: boolean;
        targetLang: 'bn' | 'en';
        translatedMeaning?: string;
        translatedWhatToDoNext?: string;
        translatedUnderstanding?: string;
        translatedDirectAnswer?: string;
        translatedChecklist?: string[];
        error?: 'signin' | 'failed';
      }
    >
  >({});

  const handleToggleTranslate = async (turnId: string, result: AnswerResult) => {
    const current = translatedTurns[turnId];
    if (current?.isTranslated) {
      setTranslatedTurns((prev) => ({
        ...prev,
        [turnId]: { ...prev[turnId], isTranslated: false },
      }));
      return;
    }

    if (current?.translatedMeaning || current?.translatedDirectAnswer) {
      setTranslatedTurns((prev) => ({
        ...prev,
        [turnId]: { ...prev[turnId], isTranslated: true },
      }));
      return;
    }

    const sampleText =
      result.followUpResponse?.directAnswer ||
      result.plainLanguageExplanation?.meaning ||
      result.problemSummary?.understanding ||
      '';
    const hasBengali = /[\u0980-\u09FF]/.test(sampleText);
    const targetLang = hasBengali ? 'en' : 'bn';

    setTranslatedTurns((prev) => ({
      ...prev,
      [turnId]: { isTranslated: false, isLoading: true, targetLang },
    }));

    try {
      // Faithful translation of the exact texts on screen (src/lib/answerTranslate.ts): the server
      // refuses a translation that changes a number, section or helpline or drops a step. It needs a
      // signed-in account and does not take a daily question.
      const steps = (result.checklist || []).map((c) => c.text).filter((t) => t && t.trim());
      const texts: Record<string, unknown> = {
        meaning: result.plainLanguageExplanation?.meaning,
        whatToDoNext: result.plainLanguageExplanation?.whatToDoNext,
        understanding: result.problemSummary?.understanding,
        directAnswer: result.followUpResponse?.directAnswer,
        ...(steps.length === (result.checklist || []).length && steps.length > 0 ? { checklist: steps.slice(0, 12) } : {}),
      };
      for (const k of Object.keys(texts)) if (!texts[k]) delete texts[k];
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const idToken = user ? await getIdToken().catch(() => null) : null;
      if (!idToken) throw new Error('sign in to translate');
      headers.Authorization = `Bearer ${idToken}`;
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers,
        body: JSON.stringify({ texts, targetLang }),
      });
      if (!res.ok) throw new Error(`translate failed (${res.status})`);
      const data = (await res.json()) as {
        translated?: { understanding?: string; meaning?: string; whatToDoNext?: string; directAnswer?: string; checklist?: string[] };
      };
      const tr = data.translated || {};

      setTranslatedTurns((prev) => ({
        ...prev,
        [turnId]: {
          isTranslated: true,
          isLoading: false,
          targetLang,
          translatedMeaning: result.plainLanguageExplanation?.meaning ? tr.meaning : undefined,
          translatedWhatToDoNext: result.plainLanguageExplanation?.whatToDoNext ? tr.whatToDoNext : undefined,
          translatedUnderstanding: result.problemSummary?.understanding ? tr.understanding : undefined,
          translatedDirectAnswer: result.followUpResponse?.directAnswer ? tr.directAnswer : undefined,
          translatedChecklist: tr.checklist && tr.checklist.length === (result.checklist || []).length ? tr.checklist : undefined,
        },
      }));
    } catch (err) {
      console.error('Translation error:', err);
      const signin = err instanceof Error && /sign in|(401)/.test(err.message);
      setTranslatedTurns((prev) => ({
        ...prev,
        [turnId]: { isTranslated: false, isLoading: false, targetLang, error: signin ? 'signin' : 'failed' },
      }));
    }
  };

  const handleCopyTurn = async (turnId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedTurnId(turnId);
      setTimeout(() => setCopiedTurnId(null), 2000);
    } catch {}
  };

  const topInputRef = useRef<HTMLTextAreaElement>(null);
  const bottomInputRef = useRef<HTMLTextAreaElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeRequestIdRef = useRef<string | null>(null);

  // Auto-resize textarea helper
  const handleTextareaInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  };

  // Monitor scroll for the floating "scroll to bottom" button (Claude Style)
  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const clientHeight = window.innerHeight;
      const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);
      setShowScrollBottom(distanceFromBottom > 180 && chatTurns.length > 0);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [chatTurns.length]);

  // Visual preview mode for layout inspection (?demo=1)
  useEffect(() => {
    if (!searchParams) return;
    if (searchParams.get('demo') === '1' && chatTurns.length === 0) {
      setChatTurns([
        {
          id: 'turn-demo-1',
          role: 'user',
          content: 'I paid in advance for online goods but the seller refused delivery or refund. How do I file a consumer complaint for compensation?',
          timestamp: new Date().toISOString(),
        },
      ]);
      setStatus('finding_sources');
    } else if (searchParams.get('demo') === 'complete' && chatTurns.length === 0) {
      // Layout preview: the deterministic engine runs on the server (dev and preview deployments only), so
      // the corpus never enters a browser chunk.
      void fetch(`/api/dev/demo-answer?lang=${lang}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((demo: { query: string; result: any } | null) => {
          if (!demo) return;
          registerProvisions(demo.result.relevantProvisions);
          setChatTurns([
            { id: 'turn-demo-user', role: 'user', content: demo.query, timestamp: new Date().toISOString() },
            {
              id: 'turn-demo-assistant',
              role: 'assistant',
              content: '',
              timestamp: new Date().toISOString(),
              result: demo.result,
            },
          ]);
          setStatus('ready');
        })
        .catch(() => {});
    }
  }, [searchParams, chatTurns.length, lang]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: scrollBehavior() });
  };

  // Dynamic time-of-day greeting (Claude Style). The page is prerendered at build time (in UTC on Vercel), so the
  // hour is read only after mount: the server and the first client render both say "Welcome", and the visitor's own
  // time-of-day greeting follows. Reading the clock during render caused React error #418 (hydration text mismatch).
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => { setHour(new Date().getHours()); }, []);
  const getGreeting = () => {
    const rawName = user?.displayName || '';
    const firstName = rawName.split(' ')[0] || (user?.email ? user.email.split('@')[0] : '');

    if (hour === null) return lang === 'bn' ? `স্বাগতম${firstName ? ', ' + firstName : ''}` : `Welcome${firstName ? ', ' + firstName : ''}`;
    if (lang === 'bn') {
      if (hour >= 5 && hour < 12) return `শুভ সকাল${firstName ? ', ' + firstName : ''}`;
      if (hour >= 12 && hour < 17) return `শুভ দুপুর${firstName ? ', ' + firstName : ''}`;
      if (hour >= 17 && hour < 22) return `শুভ সন্ধ্যা${firstName ? ', ' + firstName : ''}`;
      return `স্বাগতম${firstName ? ', ' + firstName : ''}`;
    } else {
      if (hour >= 5 && hour < 12) return `Good morning${firstName ? ', ' + firstName : ''}`;
      if (hour >= 12 && hour < 17) return `Good afternoon${firstName ? ', ' + firstName : ''}`;
      if (hour >= 17 && hour < 22) return `Good evening${firstName ? ', ' + firstName : ''}`;
      return `Welcome${firstName ? ', ' + firstName : ''}`;
    }
  };

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);


  // Smooth scroll to bottom whenever a new turn is added or status changes
  useEffect(() => {
    if (chatTurns.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: scrollBehavior() });
    }
  }, [chatTurns, status]);

  // Load user query history (Local Device Conversations & Cloudflare D1)
  const fetchHistory = useCallback(async () => {
    // 1. Always load local conversations immediately from browser localStorage
    try {
      const localConvs = getStoredConversations();
      setLocalConversations(localConvs);
    } catch {}
    setHistoryOpen(true);

    // 2. If user is signed in, also sync with Cloudflare D1 in background
    if (user) {
      setHistoryLoading(true);
      try {
        const token = await getIdToken();
        if (token) {
          const res = await fetch('/api/user/history', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            setHistoryItems(data.history || []);
          }
        }
      } catch (err) {
        console.warn('Failed to load D1 history:', err);
      } finally {
        setHistoryLoading(false);
      }
    }
  }, [user, getIdToken]);

  // Listen for global custom event to open history drawer from Header or anywhere
  useEffect(() => {
    const handleOpenHistoryEvent = () => {
      fetchHistory();
    };
    window.addEventListener('mylaws:open-history', handleOpenHistoryEvent);
    return () => {
      window.removeEventListener('mylaws:open-history', handleOpenHistoryEvent);
    };
  }, [fetchHistory]);

  // Toggle selection for a conversation ID
  const handleToggleSelectId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Select all or deselect all
  const handleSelectAll = () => {
    if (historyTab === 'local') {
      const allLocalIds = localConversations.map((c) => c.id);
      if (selectedIds.length === allLocalIds.length) {
        setSelectedIds([]);
      } else {
        setSelectedIds(allLocalIds);
      }
    } else {
      const allCloudIds = historyItems.map((c) => c.id);
      if (selectedIds.length === allCloudIds.length) {
        setSelectedIds([]);
      } else {
        setSelectedIds(allCloudIds);
      }
    }
  };

  // Delete single conversation from BOTH local and cloud
  const handleDeleteSingle = async (id: string) => {
    // 1. Delete from local storage
    deleteStoredConversation(id);
    const updatedLocal = getStoredConversations();
    setLocalConversations(updatedLocal);

    // If active conversation was deleted, clear active state
    if (getActiveConversationId() === id) {
      clearActiveConversationSession();
    }

    // 2. If user is signed in, also delete from Cloudflare D1
    let cloudFailed = false;
    if (user) {
      try {
        const token = await getIdToken();
        if (token) {
          const res = await fetch(`/api/user/history?id=${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) setHistoryItems((prev) => prev.filter((item) => item.id !== id));
          else cloudFailed = true;
        }
      } catch (err) {
        cloudFailed = true;
        console.warn('Failed to delete from D1:', err);
      }
    }
    if (cloudFailed) {
      setPrivacyMessage(t('এই ডিভাইস থেকে মুছে ফেলা হয়েছে, কিন্তু ক্লাউড ইতিহাস এখন মোছা যায়নি। একটু পরে আবার চেষ্টা করুন।', 'Deleted from this device, but the cloud history could not be deleted right now. Please try again shortly.'));
      setTimeout(() => setPrivacyMessage(null), 6000);
      return;
    }


    setPrivacyMessage(t('আলোচনাটি স্থানীয় ও ক্লাউড থেকে স্থায়ীভাবে মুছে ফেলা হয়েছে।', 'Conversation permanently deleted from local device and cloud.'));
    setTimeout(() => setPrivacyMessage(null), 3000);
  };

  // Delete all selected conversations from BOTH local and cloud
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    setIsDeleting(true);

    // 1. Delete all selected from local storage
    for (const id of selectedIds) {
      deleteStoredConversation(id);
      if (getActiveConversationId() === id) {
        clearActiveConversationSession();
      }
    }
    const updatedLocal = getStoredConversations();
    setLocalConversations(updatedLocal);

    // 2. If user is signed in, delete from Cloudflare D1
    let cloudFailed = false;
    if (user) {
      try {
        const token = await getIdToken();
        if (token) {
          const deleted: string[] = [];
          for (const id of selectedIds) {
            const res = await fetch(`/api/user/history?id=${encodeURIComponent(id)}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${token}` },
            }).catch(() => null);
            if (res?.ok) deleted.push(id);
            else cloudFailed = true;
          }
          setHistoryItems((prev) => prev.filter((item) => !deleted.includes(item.id)));
        }
      } catch (err) {
        cloudFailed = true;
        console.warn('Failed to delete batch from D1:', err);
      }
    }

    setIsDeleting(false);
    setSelectedIds([]);
    setIsSelectMode(false);
    if (cloudFailed) {
      setPrivacyMessage(t('এই ডিভাইস থেকে মুছে ফেলা হয়েছে, কিন্তু ক্লাউড ইতিহাস এখন মোছা যায়নি। একটু পরে আবার চেষ্টা করুন।', 'Deleted from this device, but the cloud history could not be deleted right now. Please try again shortly.'));
      setTimeout(() => setPrivacyMessage(null), 6000);
      return;
    }
    setPrivacyMessage(t('নির্বাচিত সংবেদনশীল আলোচনা স্থায়ীভাবে মুছে ফেলা হয়েছে।', 'Selected sensitive discussions permanently deleted from local and cloud.'));
    setTimeout(() => setPrivacyMessage(null), 3500);
  };

  // Full privacy purge: Wipe all conversations from BOTH local and cloud
  const handlePurgeAllHistory = async () => {
    setIsDeleting(true);

    // 1. Clear all local storage
    clearAllStoredConversations();
    setLocalConversations([]);
    clearActiveConversationSession();
    setChatTurns([]);
    setInput('');
    setStatus('ready');

    // 2. If user is signed in, purge entire Cloudflare D1 user history
    let cloudFailed = false;
    if (user) {
      try {
        const token = await getIdToken();
        if (token) {
          const res = await fetch('/api/user/history', {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) setHistoryItems([]);
          else cloudFailed = true;
        }
      } catch (err) {
        cloudFailed = true;
        console.warn('Failed to purge D1 history:', err);
      }
    }

    setIsDeleting(false);
    setShowConfirmWipe(false);
    setSelectedIds([]);
    setIsSelectMode(false);
    if (cloudFailed) {
      setPrivacyMessage(t('এই ডিভাইস থেকে মুছে ফেলা হয়েছে, কিন্তু ক্লাউড ইতিহাস এখন মোছা যায়নি। একটু পরে আবার চেষ্টা করুন।', 'Deleted from this device, but the cloud history could not be deleted right now. Please try again shortly.'));
      setTimeout(() => setPrivacyMessage(null), 6000);
      return;
    }
    setPrivacyMessage(t('সকল সংবেদনশীল ইতিহাস ডিভাইস ও ক্লাউড থেকে সম্পূর্ণ মুছে ফেলা হয়েছে।', 'All sensitive history completely wiped from this device and cloud.'));
    setTimeout(() => setPrivacyMessage(null), 4000);
  };

  // Suggested questions: the everyday problems people bring most often, in their own words. A click
  // only fills the box (nothing is sent), so the question can be read or edited before pressing Enter.
  // Each one is checked to route to its own answer with the right sections.
  const exampleChips = [
    {
      label: t('অনলাইনে হয়রানি', 'Online harassment'),
      query: t(
        'একজন অপরিচিত লোক ফেসবুকে প্রতিদিন আমাকে অশ্লীল মেসেজ দিয়ে হয়রানি করছে, ব্লক করলে নতুন আইডি খুলে আবার করে। আমি কী করতে পারি?',
        'A stranger keeps sending me obscene messages on Facebook every day, and opens new accounts when I block him. What can I do?'
      ),
    },
    {
      label: t('বিকাশে প্রতারণা', 'bKash scam'),
      query: t(
        'একজন বিকাশ অফিসার পরিচয় দিয়ে ফোন করে আমার OTP নিয়ে নেয়, তারপর অ্যাকাউন্ট থেকে ২০,০০০ টাকা চলে গেছে। এখন কী করব?',
        'Someone called pretending to be from bKash, got my OTP, and then 20,000 taka was taken from my account. What should I do now?'
      ),
    },
    {
      label: t('জমি দখল', 'Land grabbed'),
      query: t(
        'আমার বাবার রেখে যাওয়া জমি চাচারা জোর করে দখল করে রেখেছে, ছাড়ছে না। জমি ফেরত পেতে কী করব?',
        'My uncles have forcibly occupied the land my late father left us and will not leave. How do we get it back?'
      ),
    },
    {
      label: t('ছবি দিয়ে ব্ল্যাকমেইল', 'Photo blackmail'),
      query: t(
        'আমার প্রাক্তন আমার ব্যক্তিগত ছবি ফেসবুকে ছড়িয়ে দেওয়ার হুমকি দিয়ে টাকা চাইছে। আমি কী করব?',
        'My ex is threatening to post my private photos on Facebook unless I pay him. What should I do?'
      ),
    },
    {
      label: t('ট্রাফিক জরিমানা', 'Traffic fine'),
      query: t(
        'লাইসেন্স ছাড়া মোটরসাইকেল চালানোর জন্য ট্রাফিক পুলিশ আমার কাছে ২০,০০০ টাকা চাইছে, কোনো স্লিপ বা কাগজ দিচ্ছে না। আইনে জরিমানা কত, আর এখন কী করব?',
        'Traffic police stopped me for riding a motorbike without a licence and want 20,000 taka with no receipt. What is the legal fine and what should I do?'
      ),
    },
    {
      label: t('মোবাইল চুরি', 'Phone stolen'),
      query: t(
        'বাসে আমার মোবাইল চুরি হয়ে গেছে। থানায় জিডি কীভাবে করব, আর ফোনটা ফেরত পাওয়ার উপায় কী?',
        'My phone was stolen on the bus. How do I file a GD, and is there a way to get the phone back?'
      ),
    },
    {
      label: t('ছিনতাই', 'Mugging'),
      query: t(
        'রাতে রিকশায় যাওয়ার সময় ছিনতাইকারীরা ছুরি দেখিয়ে আমার মানিব্যাগ আর ফোন নিয়ে গেছে। মামলা করব কীভাবে?',
        'Muggers pulled a knife and took my wallet and phone while I was on a rickshaw at night. How do I file a case?'
      ),
    },
    {
      label: t('মেরে ফেলার হুমকি', 'Death threat'),
      query: t(
        'এলাকার এক লোক আমাকে ফোনে আর সামনাসামনি মেরে ফেলার হুমকি দিচ্ছে। নিজের নিরাপত্তার জন্য কী করব?',
        'A man in my area keeps threatening to kill me, on the phone and in person. What should I do to stay safe?'
      ),
    },
    {
      label: t('বকেয়া বেতন', 'Unpaid salary'),
      query: t(
        'আমি একটা গার্মেন্টস কারখানায় কাজ করি। মালিক ৩ মাস ধরে বেতন দিচ্ছে না। বকেয়া বেতন কীভাবে আদায় করব?',
        'I work in a garment factory. The owner has not paid my salary for 3 months. How do I get my unpaid wages?'
      ),
    },
    {
      label: t('অর্ডারের পণ্য পাইনি', 'Order not delivered'),
      query: t(
        'একটা অনলাইন শপে অগ্রিম টাকা দিয়ে অর্ডার করেছি, ২ সপ্তাহেও পণ্য দেয়নি, এখন ফোনও ধরছে না। কোথায় অভিযোগ করব?',
        'I paid in advance to an online shop, but after 2 weeks they have not delivered and do not answer the phone. Where can I complain?'
      ),
    },
  ];

  const fillFromSuggestion = (query: string) => {
    setInput(query);
    setComposerFlash(true);
    if (composerFlashTimerRef.current) window.clearTimeout(composerFlashTimerRef.current);
    composerFlashTimerRef.current = window.setTimeout(() => setComposerFlash(false), 900);
    window.setTimeout(() => {
      const el = topInputRef.current;
      if (!el) return;
      el.focus();
      el.style.height = 'auto';
      el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
      el.setSelectionRange(query.length, query.length);
    }, 30);
  };

  const handleClearCase = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setChatTurns([]);
    setInput('');
    setStatus('ready');
    setErrorMsg(null);
    setUrgentHelp(null);
    setClarificationAnswers({});
    setHistoryOpen(false);
    clearActiveConversationSession();
    try {
      sessionStorage.removeItem('mylaws_pending_draft');
    } catch {}
    if (bottomInputRef.current) {
      bottomInputRef.current.style.height = 'auto';
    }
    window.scrollTo({ top: 0 });
    window.setTimeout(() => {
      if (topInputRef.current) {
        topInputRef.current.style.height = 'auto';
        topInputRef.current.focus();
      }
    }, 50);
  };

  const handleAsk = async (
    customMessage?: string,
    additionalFacts: FactValue[] = [],
    overrideLang?: 'bn' | 'en',
    options?: { isClarificationSubmission?: boolean }
  ) => {
    const questionToAsk = customMessage || input;
    if (!questionToAsk.trim()) return;

    // Danger and self-harm come before every other check: the guidance is on screen before we know whether this
    // person is signed in, over a limit or online.
    const urgent = urgentKind(questionToAsk);
    const urgentLanguage = detectInputLanguage(questionToAsk, lang);
    setUrgentHelp(urgent ? { kind: urgent, language: urgentLanguage } : null);
    /** Keeps an urgent question that cannot be answered now, with the reason under the guidance and no pop-up. */
    const holdUrgent = (blocked: AnswerResult['blockedReason']) => {
      if (!urgent) return false;
      if (blocked !== 'quota_exceeded' && blocked !== 'rate_limited') savePendingQuestion(questionToAsk);
      setInput(questionToAsk.trim());
      setUrgentHelp({ kind: urgent, language: urgentLanguage, blocked });
      return true;
    };

    // Wait for Firebase to finish resolving whether the visitor is signed in so an already signed-in
    // person arriving via /ask?prompt=... never gets routed through the guest path.
    if (authLoading) {
      savePendingQuestion(questionToAsk);
      setInput(questionToAsk.trim());
      askedWhileAuthLoadingRef.current = true;
      return;
    }

    const token = user ? await getIdToken() : null;
    if (user && !token) {
      if (holdUrgent('session_expired')) return;
      savePendingQuestion(questionToAsk);
      setInput(questionToAsk.trim());
      openAuthModal(
        'login',
        t(
          'আপনার লগইন সেশনের মেয়াদ উত্তীর্ণ হয়েছে। দয়া করে আবার সাইন ইন করুন।',
          'Your session has expired. Please sign in again.'
        )
      );
      return;
    }

    // Signed-in daily quota check
    if (user && quota && quota.remaining <= 0) {
      if (holdUrgent('quota_exceeded')) return;
      setQuotaModalOpen(true);
      return;
    }

    // Guest fast-path: if the server already gated this device today, open sign-in immediately
    // without appending a flickering unanswered message bubble.
    if (!user && isGuestLimitReachedToday()) {
      if (holdUrgent('guest_limit')) return;
      savePendingQuestion(questionToAsk);
      setInput(questionToAsk.trim());
      openAuthModal('login', signInToContinueMessage());
      return;
    }

    // Detect query language intelligently (English, Bengali, or Banglish)
    const detectedLang = detectInputLanguage(questionToAsk, lang);
    const targetLang = overrideLang || detectedLang;

    // If query language changed, sync the app language
    if (detectedLang !== lang && !overrideLang) {
      setLang(detectedLang);
    }

    // Prevent duplicate rapid submissions if currently loading
    if (status === 'submitted' || status === 'finding_sources') {
      return;
    }

    // Cancel any inflight request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const currentRequestId = crypto.randomUUID();
    activeRequestIdRef.current = currentRequestId;

    // Immediately append user turn to chat stream
    const userTurn: ChatTurn = {
      id: `user-${currentRequestId}`,
      role: 'user',
      content: questionToAsk.trim(),
      timestamp: new Date().toISOString(),
    };

    setChatTurns((prev) => [...prev, userTurn]);
    setInput('');
    if (topInputRef.current) topInputRef.current.style.height = 'auto';
    if (bottomInputRef.current) bottomInputRef.current.style.height = 'auto';
    setStatus('submitted');
    setErrorMsg(null);

    try {
      // Gather previous conversation history
      const historyPayload: ChatHistoryMessage[] = chatTurns.map((turn) => ({
        role: turn.role,
        content: turn.content,
      }));

      // Merge accumulated facts from all previous turns
      const mergedFactsMap = new Map<string, FactValue>();
      chatTurns.forEach((turn) => {
        turn.result?.userFacts?.forEach((f) => mergedFactsMap.set(f.fieldId, f));
      });
      additionalFacts.forEach((f) => mergedFactsMap.set(f.fieldId, f));

      const payloadFacts = Array.from(mergedFactsMap.values());

      const payload: Partial<AnswerRequest> = {
        requestId: currentRequestId,
        originalMessage: questionToAsk.trim(),
        language: targetLang,
        facts: payloadFacts,
        conversationHistory: historyPayload,
        ...(options?.isClarificationSubmission ? { isClarificationSubmission: true } : {}),
      };

      const requestHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        requestHeaders.Authorization = `Bearer ${token}`;
        // Privacy setting (/privacy): when off, the question is counted for the daily limit but not stored.
        if (!saveHistory) requestHeaders['x-mylaws-save-history'] = '0';
      } else {
        const deviceId = getOrCreateGuestDeviceId();
        if (deviceId) requestHeaders['x-mylaws-device-id'] = deviceId;
      }

      const res = await fetch('/api/answer', {
        method: 'POST',
        credentials: 'same-origin',
        headers: requestHeaders,
        body: JSON.stringify(payload),
        signal: abortController.signal,
      });

      // Ignore stale responses if another request was triggered
      if (activeRequestIdRef.current !== currentRequestId) {
        return;
      }

      if (res.status === 401) {
        const errJson = await res.json().catch(() => ({}));
        setChatTurns((prev) => prev.filter((turn) => turn.id !== userTurn.id));
        savePendingQuestion(questionToAsk);
        setInput(questionToAsk.trim());
        // Only this device's own limit is remembered for the day, not a busy shared connection.
        if (errJson.error === 'guest_limit_reached') markGuestLimitReachedToday();
        if (holdUrgent(user ? 'session_expired' : 'guest_limit')) {
          setStatus('ready');
          return;
        }
        if (!user) {
          openAuthModal('login', signInToContinueMessage());
        } else {
          openAuthModal(
            'login',
            t(
              'আপনার লগইন সেশনের মেয়াদ উত্তীর্ণ হয়েছে। দয়া করে আবার সাইন ইন করুন।',
              'Your session has expired. Please sign in again.'
            )
          );
        }
        setStatus('ready');
        return;
      }

      if (res.status === 429) {
        const errJson = await res.json().catch(() => ({}));
        const overQuota = errJson.error === 'quota_exceeded';
        const activeLimit = errJson.userQuota?.dailyLimit || quota?.dailyLimit || 30;
        if (overQuota) {
          setQuota(
            errJson.userQuota || { dailyLimit: activeLimit, usedToday: activeLimit, remaining: 0, canQuery: false }
          );
        }
        if (holdUrgent(overQuota ? 'quota_exceeded' : 'rate_limited')) {
          setChatTurns((prev) => prev.filter((turn) => turn.id !== userTurn.id));
          setStatus('ready');
          return;
        }
        const quotaError = overQuota
          ? t(
              `আজকের ${num(String(activeLimit))}টি প্রশ্ন শেষ হয়েছে। রাত ১২টার পর আবার প্রশ্ন করতে পারবেন।`,
              `You have used today’s ${activeLimit} questions. You can ask again after midnight.`
            )
          : t(
              'অল্প সময়ে অনেক প্রশ্ন এসেছে। একটু পরে আবার চেষ্টা করুন।',
              'Too many questions in a short time. Please wait a little and try again.'
            );
        setErrorMsg(quotaError);
        if (overQuota) setQuotaModalOpen(true);

        const assistantErrorTurn: ChatTurn = {
          id: `assistant-err-${currentRequestId}`,
          role: 'assistant',
          content: '',
          timestamp: new Date().toISOString(),
          error: quotaError,
        };
        setChatTurns((prev) => [...prev, assistantErrorTurn]);
        setStatus('unavailable');
        return;
      }

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || t('অনুরোধ সম্পন্ন করা যায়নি।', 'Request could not be processed.'));
      }

      const data: AnswerResult = await res.json();

      // The server refused an urgent message but sent its guidance: same as a refusal, under the panel.
      if (data.emergencyOnly && holdUrgent(data.blockedReason)) {
        if (data.blockedReason === 'guest_limit') markGuestLimitReachedToday();
        setChatTurns((prev) => prev.filter((turn) => turn.id !== userTurn.id));
        setStatus('ready');
        return;
      }

      if (activeRequestIdRef.current === currentRequestId) {
        if (user && data.userQuota) {
          setQuota(data.userQuota);
        }

        const assistantTurn: ChatTurn = {
          id: `assistant-${currentRequestId}`,
          role: 'assistant',
          content:
            data.followUpResponse?.directAnswer ||
            data.plainLanguageExplanation?.meaning ||
            data.problemSummary?.understanding ||
            '',
          timestamp: new Date().toISOString(),
          result: data,
        };

        setChatTurns((prev) => [...prev, assistantTurn]);
        setStreamingTurnId(assistantTurn.id);
        if (data.isFollowUp && data.followUpResponse) {
          setStreamingStage('done');
        } else if (data.problemSummary?.understanding) {
          setStreamingStage('understanding');
        } else if (data.plainLanguageExplanation?.meaning) {
          setStreamingStage('meaning');
        } else {
          setStreamingStage('done');
        }
        setStatus(data.status);
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        return;
      }
      if (activeRequestIdRef.current === currentRequestId) {
        const fallbackMsg = err.message || t('সার্ভার ত্রুটি। অনুগ্রহ করে আবার চেষ্টা করুন।', 'Server error. Please try again.');
        setErrorMsg(fallbackMsg);
        const assistantErrorTurn: ChatTurn = {
          id: `assistant-err-${currentRequestId}`,
          role: 'assistant',
          content: '',
          timestamp: new Date().toISOString(),
          error: fallbackMsg,
        };
        setChatTurns((prev) => [...prev, assistantErrorTurn]);
        setStatus('unavailable');
      }
    }
  };


  const handleClarificationSubmit = (lastResult: AnswerResult) => {
    // Extract non-empty answers and map directly to canonical fieldIds
    const answeredFacts: FactValue[] = Object.entries(clarificationAnswers)
      .filter(([_, val]) => val && val.trim().length > 0)
      .map(([fieldId, val]) => ({
        fieldId,
        value: val.trim(),
        status: 'user_confirmed',
        provenance: 'clarification_response',
      }));

    if (answeredFacts.length === 0) return;

    // Build human-friendly follow up clarification message using localized option labels
    const questionByField = new Map(
      (lastResult.clarificationQuestions || []).map((q) => [q.fieldId, q])
    );
    const answeredSummary = answeredFacts
      .map((f) => {
        const q = questionByField.get(f.fieldId);
        const opt = q?.options?.find((o) => o.value === f.value);
        if (opt) return t(opt.label.bn, opt.label.en);
        return f.value;
      })
      .join(', ');
    const followUpMessage = `${t('অতিরিক্ত নিশ্চিত তথ্য: ', 'Additional confirmed details: ')}${answeredSummary}`;

    setClarificationAnswers({});
    handleAsk(followUpMessage, answeredFacts, lang, { isClarificationSubmission: true });
  };

  const handleGoToDraft = (docType: string, turnResult?: AnswerResult, stepContext?: string) => {
    const activeResult = turnResult || [...chatTurns].reverse().find((t) => t.result)?.result;
    if (!activeResult) return;

    const lastUserTurn = [...chatTurns].reverse().find((t) => t.role === 'user');
    // Only what the citizen wrote in this conversation, never the generated answer (draftFactExtractor.ts).
    const userMessages = chatTurns.filter((t) => t.role === 'user').map((t) => t.content || '');
    const draftPayload = {
      type: docType,
      facts: activeResult.userFacts,
      extracted: extractDraftFacts(userMessages, docType),
      query: lastUserTurn?.content || '',
      stepContext: stepContext || '',
      issueTitle: activeResult.problemSummary?.identifiedIssue || '',
    };
    try {
      sessionStorage.setItem('mylaws_pending_draft', JSON.stringify(draftPayload));
    } catch {}
    router.push('/drafts');
  };

  // Reference to prevent duplicate URL triggers
  const hasHandledUrlRef = useRef<string | null>(null);

  // Persist conversation turns to localStorage once confirmed (never persist an unconfirmed
  // optimistic turn that might be gated by 401 before an answer arrives).
  useEffect(() => {
    if (status === 'submitted') return;
    if (chatTurns.length > 0 && !chatTurns[0]?.id?.startsWith('turn-demo-')) {
      saveConversation(chatTurns);
    }
  }, [chatTurns, status]);

  // A question kept from before sign-in (or while auth was loading): send it as soon as auth settles.
  useEffect(() => {
    if (authLoading) return;
    const pending = readPendingQuestion();
    if (!pending) {
      askedWhileAuthLoadingRef.current = false;
      return;
    }
    const wasWaitingOnAuth = askedWhileAuthLoadingRef.current;
    askedWhileAuthLoadingRef.current = false;
    if (user) {
      clearPendingQuestion();
      handleAsk(pending);
    } else if (wasWaitingOnAuth) {
      // Guest arrived via /ask?prompt=... while Firebase was loading: ask immediately as a guest.
      clearPendingQuestion();
      handleAsk(pending);
    } else {
      // Signed out after previously hitting the guest cap: keep the question in the box without
      // auto-opening the modal on page reload.
      setInput(pending);
      const kind = urgentKind(pending);
      if (kind) setUrgentHelp({ kind, language: detectInputLanguage(pending, lang), blocked: 'guest_limit' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user]);

  // Handle URL query parameters (?prompt=..., ?q=..., ?id=..., ?new=1, ?openHistory=1) and session restoration
  useEffect(() => {
    if (!searchParams) return;
    const isNew = searchParams.get('new') === '1';
    const targetId = searchParams.get('id');
    const targetPrompt = searchParams.get('prompt') || searchParams.get('q');
    const openHist = searchParams.get('openHistory');

    if (openHist === '1' || openHist === 'true') {
      fetchHistory();
      window.history.replaceState({}, '', '/ask');
      return;
    }

    if (isNew) {
      if (hasHandledUrlRef.current === 'new') return;
      hasHandledUrlRef.current = 'new';
      clearActiveConversationSession();
      setChatTurns([]);
      setInput('');
      setStatus('ready');
      window.history.replaceState({}, '', '/ask');
      return;
    }

    if (targetId || targetPrompt) {
      const key = `${targetId || ''}:${targetPrompt || ''}`;
      if (hasHandledUrlRef.current === key) return;
      hasHandledUrlRef.current = key;

      // 1. Only restore from local storage if targetId is explicitly provided (clicking a history drawer item)
      if (targetId) {
        const cached = findStoredConversation(targetId, targetPrompt);
        if (cached && cached.turns && cached.turns.length > 0) {
          setChatTurns(cached.turns);
          setActiveConversationId(cached.id);
          setStatus('ready');
          setInput('');
          window.history.replaceState({}, '', '/ask');
          return;
        }
      }

      // 2. If targetPrompt is passed (e.g. from home page prompt, chip, sample query, or search bar):
      // ALWAYS execute handleAsk so the AI generates the answer with the live letter-by-letter animation!
      if (targetPrompt && targetPrompt.trim()) {
        handleAsk(targetPrompt.trim());
        window.history.replaceState({}, '', '/ask');
        return;
      }
    }

    // 3. Fallback: on fresh page load without URL parameters, restore the active conversation if available
    if (chatTurns.length === 0 && !hasHandledUrlRef.current) {
      hasHandledUrlRef.current = 'initial';
      const active = getActiveConversation();
      if (active && active.turns && active.turns.length > 0) {
        setChatTurns(active.turns);
        setStatus('ready');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, chatTurns.length]);

  const latestResult = [...chatTurns].reverse().find((t) => t.result)?.result;
  const dailyLimit = quota?.dailyLimit || 30;
  const remainingQuestions = quota ? quota.remaining : dailyLimit;
  const formattedRemaining = num(String(remainingQuestions));
  const formattedDailyLimit = num(String(dailyLimit));
  const isChatMode = chatTurns.length > 0;

  const needsSignIn =
    !!urgentHelp?.blocked && urgentHelp.blocked !== 'quota_exceeded' && urgentHelp.blocked !== 'rate_limited';
  const urgentPanel = urgentHelp && (
    <div ref={urgentHelpRef} className="w-full mb-4">
      <UrgentHelp kind={urgentHelp.kind} language={urgentHelp.language}>
        {urgentHelp.blocked ? (
          <>
            <p>
              {urgentHelp.blocked === 'quota_exceeded'
                ? t(
                    'আজকের প্রশ্ন শেষ হয়েছে, তাই আইনি উত্তর এখন দেওয়া যাচ্ছে না। রাত ১২টার পর আবার প্রশ্ন করতে পারবেন।',
                    'You have used today’s questions, so we cannot give the legal answer now. You can ask again after midnight.'
                  )
                : urgentHelp.blocked === 'rate_limited'
                  ? t(
                      'আইনি উত্তরের জন্য একটু পরে আবার পাঠান। আপনার লেখাটি বাক্সে রাখা আছে।',
                      'For the legal answer, send it again in a little while. Your message is still in the box.'
                    )
                  : t(
                      'আইনি উত্তরের জন্য লগইন করুন। আপনার লেখাটি রাখা আছে।',
                      'Sign in to get the legal answer. Your message is kept.'
                    )}
            </p>
            {urgentHelp.blocked === 'session_expired' ? (
              // The sign-in window repeats the guidance above its form (AuthModal).
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="mt-2 inline-flex min-h-[44px] items-center rounded-xl border border-red-900/40 bg-white px-4 py-2 font-semibold hover:bg-red-100 cursor-pointer"
              >
                {t('আবার লগইন করুন', 'Sign in again')}
              </button>
            ) : needsSignIn && (
              <Link
                href="/login?redirect=/ask"
                className="mt-2 inline-flex min-h-[44px] items-center rounded-xl border border-red-900/40 bg-white px-4 py-2 font-semibold hover:bg-red-100"
              >
                {t('লগইন করুন', 'Sign in')}
              </Link>
            )}
          </>
        ) : null}
      </UrgentHelp>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col bg-bg-light text-primary-light font-sans transition-colors duration-200">
      <Suspense fallback={null}>
        <SearchParamsBridge onChange={setSearchParams} />
      </Suspense>
      <Header />

      <main className={`flex-1 w-full mx-auto px-3 sm:px-4 ${isChatMode ? 'max-w-3xl py-2 sm:py-4 pb-52 sm:pb-52' : 'max-w-4xl py-2 md:py-6 flex flex-col justify-between md:justify-center md:h-auto' + (urgentHelp ? '' : ' h-[calc(100dvh-12rem)]')}`}>

        {/* ============================================================
            INITIAL COMPOSER HERO (Claude Style - Shown only before conversation starts)
            ============================================================ */}
        {!isChatMode && (
          <div className="flex-1 flex flex-col justify-between md:justify-center max-w-3xl mx-auto w-full px-2 sm:px-4 py-2 md:py-8 animate-in fade-in duration-300 h-full">
            {/* Top / Center Greeting (Clean Claude style - centered typography, no emblem) */}
            <div className="flex flex-col items-center text-center space-y-2 my-auto md:my-0 md:mb-8 px-2">
              <h1 className="font-cinzel text-2xl sm:text-4xl font-bold tracking-tight text-primary-light leading-snug">
                {getGreeting()}
              </h1>
              <p className="hidden sm:block font-hind text-xs sm:text-sm text-secondary-light max-w-md">
                {t(
                  'আপনার আইনি পরিস্থিতি বা সমস্যাটি খুলে বলুন—আমরা যাচাইকৃত আইন, করণীয় ধাপ ও প্রস্তুত খসড়া দেব।',
                  'Describe your situation or legal question—we provide verified statutes, actionable steps, and drafts.'
                )}
              </p>
            </div>

            {/* Asking Chat Box (Down on mobile like Claude, centered on desktop - unified in one div) */}
            <div className="w-full pb-2 lg:pb-0">
              {urgentPanel}
              <div data-testid="ask-composer" className={`composer-card w-full rounded-2xl sm:rounded-3xl border border-border-light bg-surface-cardLight p-3.5 sm:p-4 ${composerFlash ? 'composer-filled' : ''}`}>
                <textarea
                  id="top-legal-input"
                  ref={topInputRef}
                  rows={2}
                  value={input}
                  onInput={handleTextareaInput}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && (typeof window === 'undefined' || window.innerWidth > 768)) {
                      e.preventDefault();
                      if (status !== 'submitted' && status !== 'finding_sources' && input.trim()) {
                        handleAsk();
                      }
                    }
                  }}
                  placeholder={t(
                    'আপনার আইনি পরিস্থিতি বা প্রশ্নটি লিখুন...',
                    'Describe your situation or legal question...'
                  )}
                  className="w-full resize-none border-none bg-transparent p-1 text-base sm:text-base text-primary-light placeholder-secondary-light/80 focus:outline-none min-h-[56px] sm:min-h-[72px] leading-relaxed"
                />

                {/* Start screen: nothing to close yet, so only the send button (Enter also sends). */}
                <div className="flex items-center justify-end pt-1">
                  <button
                    type="button"
                    disabled={status === 'submitted' || status === 'finding_sources' || !input.trim()}
                    onClick={() => handleAsk()}
                    className={`tap-target ml-auto h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                      status === 'submitted' || status === 'finding_sources' || !input.trim()
                        ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 cursor-not-allowed'
                        : 'send-ready bg-black text-white hover:bg-zinc-800 shadow-md hover:shadow-lg active:scale-95'
                    }`}
                    title={t('প্রশ্ন পাঠান (Enter)', 'Send question (Enter)')}
                    aria-label={t('প্রশ্ন পাঠান', 'Send question')}
                  >
                    {status === 'submitted' || status === 'finding_sources' ? (
                      <Loader2 className="h-4 w-4 animate-spin text-zinc-500" />
                    ) : (
                      <ArrowUp className="h-4 w-4 stroke-[2.5]" />
                    )}
                  </button>
                </div>
              </div>

              {/* Suggested questions: a tap puts the full question in the box; nothing is sent until Enter. */}
              <div
                data-testid="ask-suggestions"
                role="group"
                aria-label={t('সাধারণ প্রশ্ন', 'Common questions')}
                className="no-scrollbar mt-4 sm:mt-5 flex md:flex-wrap md:justify-center gap-1.5 sm:gap-2 overflow-x-auto md:overflow-visible px-1 py-1 -mx-1"
              >
                {exampleChips.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => fillFromSuggestion(chip.query)}
                    title={chip.query}
                    className="chip-suggest shrink-0 whitespace-nowrap rounded-full border border-border-light/80 bg-transparent px-3 py-1 text-[13px] leading-6 text-secondary-light font-hind hover:border-accent-light/50 hover:bg-surface-cardLight hover:text-primary-light cursor-pointer active-press"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <p className="hidden md:block mt-8 text-center text-[11px] text-secondary-light/60 font-hind">
                {t(
                  'উত্তরগুলো সরকারি আইনের পাঠ থেকে তৈরি। আদালতে ব্যবহারের আগে মূল আইন মিলিয়ে নিন।',
                  'MyLaws analyzes official statutory gazettes. Verify official legal gazettes for formal court proceedings.'
                )}
              </p>
            </div>
          </div>
        )}

        {/* Global Error Banner */}
        {errorMsg && (
          <div className="mt-6 p-4 rounded-xl border border-red-300 bg-red-50 text-red-800 text-xs flex items-start gap-3">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-semibold">{t('ত্রুটি ঘটেছে:', 'Notice:')}</span>
              <p>{errorMsg}</p>
            </div>
          </div>
        )}

        {/* ============================================================
            CHAT STREAM CONVERSATION VIEW (Active after inquiry starts)
            ============================================================ */}
        {isChatMode && (
          <div className="mt-2 sm:mt-3 space-y-6 sm:space-y-8 animate-in fade-in duration-200">
            {chatTurns.map((turn, turnIdx) => (
              <div key={turn.id} className="space-y-4">
                {/* ------------------------------------------------------
                    USER MESSAGE BUBBLE
                    ------------------------------------------------------ */}
                {turn.role === 'user' && (
                  <div className="flex items-start justify-end gap-3 max-w-2xl ml-auto animate-message-in">
                    <div className="space-y-1.5 text-right">
                      <div className="flex items-center justify-end gap-2 text-xs text-secondary-light font-hind">
                        <span>{timeLabel(turn.timestamp, lang)}</span>
                        <span className="hidden sm:inline font-semibold text-primary-light">{user?.displayName || t('আপনি', 'You')}</span>
                      </div>
                      <div className="p-4 sm:p-5 rounded-2xl rounded-tr-xs bg-accent-light font-hind text-[15px] sm:text-base text-white shadow-sm leading-relaxed text-left whitespace-pre-wrap transition-transform duration-200 hover:scale-[1.005]">
                        {turn.content}
                      </div>
                    </div>
                    <div className="hidden sm:flex h-8 w-8 rounded-full bg-accent-light/20 border border-accent-light/40 items-center justify-center shrink-0 mt-4 text-accent-light shadow-2xs">
                      <User className="h-4 w-4" />
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------
                    ASSISTANT MESSAGE WITH CANONICAL 4-STEP CARDS
                    ------------------------------------------------------ */}
                {turn.role === 'assistant' && (
                  <div className="space-y-6 animate-message-in">
                    {/* Top Assistant Persona Banner & Quick Copy / Translate Action Bar */}
                    <div className="flex items-center justify-between gap-2.5 pb-1">
                      {/* Left: Persona Identity & Timestamp */}
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-8 w-8 rounded-full bg-accent-light/15 border border-accent-light/30 p-1 flex items-center justify-center shrink-0 shadow-2xs">
                          <Image
                            src="/images/mylaws-assistant-avatar.png"
                            alt="MyLaws"
                            width={32}
                            height={32}
                            className="w-full h-full object-contain"
                            priority
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2 min-w-0">
                          <span className="font-cinzel text-xs font-bold text-primary-light tracking-wide truncate">
                            {t('MyLaws সহকারী', 'MyLaws Legal Assistant')}
                          </span>
                          <span className="text-xs text-secondary-light font-hind whitespace-nowrap shrink-0">
                            {timeLabel(turn.timestamp, lang)}
                          </span>
                        </div>
                      </div>

                      {/* Right: Cohesive Micro-Action Toolbar (Translate & Copy) */}
                      {turn.result && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          {(() => {
                            const transState = translatedTurns[turn.id];
                            const sampleText =
                              turn.result?.followUpResponse?.directAnswer ||
                              turn.result?.plainLanguageExplanation?.meaning ||
                              '';
                            const isBn = /[\u0980-\u09FF]/.test(sampleText);
                            const targetLabel = isBn ? 'English' : 'বাংলা';

                            return (
                              <>
                              {transState?.error && !transState.isLoading && (
                                <span role="status" className="text-[11px] font-hind text-zinc-500 max-w-[11rem] leading-tight text-right">
                                  {transState.error === 'signin'
                                    ? t('অনুবাদ দেখতে সাইন ইন করুন', 'Sign in to translate')
                                    : t('অনুবাদ করা যায়নি, আবার চেষ্টা করুন', 'Could not translate, try again')}
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => handleToggleTranslate(turn.id, turn.result!)}
                                disabled={transState?.isLoading}
                                className={`tap-target h-7 inline-flex items-center gap-1.5 px-2.5 sm:px-3 rounded-lg text-xs font-hind font-semibold border transition-all active:scale-95 cursor-pointer shadow-2xs ${
                                  transState?.isTranslated
                                    ? 'border-black bg-black text-white font-bold ring-2 ring-black/10 shadow-xs'
                                    : 'border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-900 hover:text-white hover:border-zinc-900'
                                }`}
                                title={
                                  transState?.isTranslated
                                    ? t('মূল লেখা দেখুন', 'Show original text')
                                    : t(`${targetLabel} অনুবাদ`, `Translate to ${targetLabel}`)
                                }
                              >
                                {transState?.isLoading ? (
                                  <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-600" />
                                    <span className="text-xs whitespace-nowrap">{t('অনুবাদ হচ্ছে...', 'Translating...')}</span>
                                  </>
                                ) : transState?.isTranslated ? (
                                  <>
                                    <Languages className="h-3.5 w-3.5" />
                                    <span className="text-xs font-bold whitespace-nowrap">{t('মূল লেখা', 'Original')}</span>
                                  </>
                                ) : (
                                  <>
                                    <Languages className="h-3.5 w-3.5 stroke-[2.2] shrink-0" />
                                    <span className="text-xs font-bold tracking-wide whitespace-nowrap">
                                      {targetLabel}
                                      <span className="hidden sm:inline"> {t('অনুবাদ', 'Translation')}</span>
                                    </span>
                                  </>
                                )}
                              </button>
                              </>
                            );
                          })()}

                          <button
                            type="button"
                            onClick={() => {
                              const transState = translatedTurns[turn.id];
                              const activeMeaning = transState?.isTranslated && transState.translatedMeaning
                                ? transState.translatedMeaning
                                : turn.result?.plainLanguageExplanation?.meaning || '';
                              const activeUnderstanding = transState?.isTranslated && transState.translatedUnderstanding
                                ? transState.translatedUnderstanding
                                : turn.result?.problemSummary?.understanding || '';
                              const activeDirect = transState?.isTranslated && transState.translatedDirectAnswer
                                ? transState.translatedDirectAnswer
                                : turn.result?.followUpResponse?.directAnswer || '';

                              const rawCopy = activeDirect || `${activeUnderstanding}\n\n${activeMeaning}`;
                              const copyText = rawCopy.replace(/\*\*/g, '').trim();
                              handleCopyTurn(turn.id, copyText);
                            }}
                            className={`tap-target h-7 inline-flex items-center gap-1.5 px-2.5 rounded-lg text-xs font-hind border transition-all active:scale-95 cursor-pointer shadow-2xs ${
                              copiedTurnId === turn.id
                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 font-bold'
                                : 'border-zinc-200 bg-white text-zinc-700 hover:text-black hover:border-zinc-400'
                            }`}
                            title={t('উত্তর কপি করুন', 'Copy response')}
                          >
                            {copiedTurnId === turn.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span className="text-emerald-700 font-semibold text-xs whitespace-nowrap">{t('কপি হয়েছে', 'Copied')}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5 text-zinc-600" />
                                <span className="text-xs font-medium whitespace-nowrap">{t('কপি', 'Copy')}</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Error Turn Message if failed */}
                    {turn.error ? (
                      <div className="p-4 rounded-2xl border border-red-300 bg-red-50 text-red-800 text-xs flex items-start gap-3">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <span className="font-semibold">{t('ত্রুটি ঘটেছে:', 'Notice:')}</span>
                          <p>{turn.error}</p>
                        </div>
                      </div>
                    ) : turn.result ? (
                      turn.result.isFollowUp && turn.result.followUpResponse ? (
                        <div className="space-y-4">
                          {/* Top Contextual Badge */}
                          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl border border-border-light bg-surface-light shadow-2xs">
                            <div className="flex items-center gap-2.5">
                              <span className="p-1.5 rounded-lg bg-accent-light/10 text-accent-light">
                                <MessageSquare className="h-4 w-4" />
                              </span>
                              <div>
                                <span className="text-xs font-bold text-primary-light font-anek block">
                                  {turn.result.isGreeting
                                    ? t('স্বাগতম ও পরিচিতি', 'Welcome & Introduction')
                                    : turn.result.isCapability
                                    ? t('MyLaws-এর সেবাসমূহ ও সক্ষমতা', 'MyLaws Capabilities & Services')
                                    : turn.result.isOutOfScope
                                    ? t('সাধারণ আলোচনা ও প্রশ্নোত্তর', 'General Conversation')
                                    : t('প্রাসঙ্গিক আইনি উত্তর ও বিশদ তথ্য', 'Contextual Legal Follow-Up')}
                                </span>
                                <span className="text-xs text-secondary-light font-hind">
                                  {turn.result.isGreeting
                                    ? t('আপনার আইনি সহকারী সেবায় প্রস্তুত', 'Your legal assistant is ready to help')
                                    : turn.result.isCapability
                                    ? t('আইন, করণীয় ও আবেদনের খসড়া', 'Verified law, action checklists, and legal drafts')
                                    : turn.result.isOutOfScope
                                    ? t('সহায়তামূলক উত্তর ও আইনি সেবা সংযোগ', 'Helpful response and legal guidance connection')
                                    : t('সংক্ষিপ্ত ও কার্যকর আইনি ব্যাখ্যা', 'Focused answer based on your inquiry')}
                                </span>
                              </div>
                            </div>

                            {/* Provenance Badge */}
                            <div className="flex items-center gap-2">
                              {turn.result.groundingLevel === 'general_guidance' ? (
                                <span
                                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200"
                                  title={t(
                                    'আমাদের যাচাই-করা আইনের তালিকায় এ বিষয়ের নির্দিষ্ট ধারা নেই। এটি সাধারণ তথ্য; সিদ্ধান্তের আগে 16699 নম্বরে বিনামূল্যে আইনি সহায়তা নিন।',
                                    'Our verified law list has no specific section for this. This is general information; call 16699 for free legal aid before acting.'
                                  )}
                                >
                                  <AlertTriangle className="h-3 w-3" />
                                  <span>{t('সাধারণ তথ্য — নির্দিষ্ট ধারা পাওয়া যায়নি', 'General guidance — no specific law section found')}</span>
                                </span>
                              ) : turn.result.isOutOfScope || turn.result.isGreeting || turn.result.isCapability ? (
                                // No law is involved in these replies, so they must not claim a check against verified law.
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-zinc-100 text-zinc-700 border border-zinc-200">
                                  <Cpu className="h-3 w-3" />
                                  <span>{t('সাধারণ উত্তর — আইনি তথ্য নয়', 'General reply — not legal information')}</span>
                                </span>
                              ) : turn.result.engineProvenance === 'online_meta' ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                                  <Cpu className="h-3 w-3" />
                                  <span>{t('এআই-সহায়িত, যাচাই-করা আইনের ধারা থেকে', 'AI-assisted, checked against verified law')}</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-accent-light/10 text-accent-light border border-accent-light/20">
                                  <BookmarkCheck className="h-3 w-3" />
                                  <span>{t('আইনের সাথে মেলানো উত্তর', 'Verified statutory guidance')}</span>
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Main Focused Conversational Response Box */}
                          <div className="p-4 sm:p-7 rounded-2xl sm:rounded-3xl border border-border-light bg-surface-cardLight shadow-sm space-y-4 sm:space-y-5">
                            {/* Direct Conversational Answer with Letter-by-Letter Typewriter Animation */}
                            <div className="space-y-2">
                              <TypewriterText
                                text={num(
                                  translatedTurns[turn.id]?.isTranslated && translatedTurns[turn.id]?.translatedDirectAnswer
                                    ? translatedTurns[turn.id]!.translatedDirectAnswer!
                                    : turn.result.followUpResponse.directAnswer
                                )}
                                isStreaming={streamingTurnId === turn.id}
                                onComplete={() => setStreamingTurnId(null)}
                                isBn={lang === 'bn'}
                              />
                            </div>

                            {/* Structured Key Points / Documents / Steps - Collapsible Dropdown */}
                            {streamingTurnId !== turn.id && turn.result.followUpResponse.keyPoints && turn.result.followUpResponse.keyPoints.length > 0 && (
                              <details className="group rounded-2xl border border-border-light/80 bg-surface-light/60 hover:border-accent-light/40 transition-all shadow-2xs overflow-hidden">
                                <summary className="flex items-center justify-between gap-3 p-3.5 sm:p-4 cursor-pointer select-none list-none text-xs sm:text-sm font-anek font-bold text-primary-light hover:bg-bg-light/60 transition-colors">
                                  <div className="flex items-center gap-2.5">
                                    <div className="h-6 w-6 rounded-lg bg-accent-light/10 text-accent-light flex items-center justify-center shrink-0">
                                      <Layers className="h-3.5 w-3.5" />
                                    </div>
                                    <span className="font-semibold text-primary-light font-anek">
                                      {turn.result.isGreeting || turn.result.isCapability
                                        ? t('MyLaws কীভাবে সাহায্য করে (৪টি মূল স্তম্ভ দেখুন)', 'How MyLaws assists you (View 4 core pillars)')
                                        : t('প্রাসঙ্গিক ধাপ ও দিকনির্দেশনা দেখুন', 'View relevant steps & guidance')}
                                    </span>
                                    <span className="text-xs font-normal text-secondary-light font-hind hidden sm:inline-block">
                                      • {t('ক্লিক করে জানুন', 'Click to view')}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5 text-accent-light shrink-0">
                                    <span className="text-xs font-hind font-semibold group-open:hidden">
                                      {t('দেখুন', 'Expand')}
                                    </span>
                                    <span className="text-xs font-hind font-semibold hidden group-open:inline">
                                      {t('সংক্ষেপ করুন', 'Collapse')}
                                    </span>
                                    <ChevronDown className="h-4 w-4 transition-transform duration-200 group-open:rotate-180" />
                                  </div>
                                </summary>

                                <div className="p-3.5 sm:p-4 pt-1 sm:pt-2 border-t border-border-light/40 space-y-2.5 bg-bg-light/30">
                                  {turn.result.followUpResponse.keyPoints.map((point, pIdx) => {
                                    const colonIdx = point.indexOf(':');
                                    const hasColon = colonIdx > -1 && colonIdx < 45;
                                    const title = hasColon ? point.slice(0, colonIdx + 1) : '';
                                    const desc = hasColon ? point.slice(colonIdx + 1).trim() : point;

                                    return (
                                      <div
                                        key={pIdx}
                                        className="flex items-start gap-3 p-3 rounded-xl bg-surface-cardLight border border-border-light/70 text-xs sm:text-sm font-hind text-primary-light leading-relaxed transition-all hover:border-accent-light/30 shadow-2xs"
                                      >
                                        <div className="h-5 w-5 rounded-full bg-accent-light/15 text-accent-light flex items-center justify-center shrink-0 mt-0.5 font-bold font-anek text-xs">
                                          {pIdx + 1}
                                        </div>
                                        <div className="flex-1 leading-relaxed">
                                          {hasColon ? (
                                            <>
                                              <strong className="font-bold text-accent-light dark:text-accent-dark font-anek mr-1.5">
                                                {num(title)}
                                              </strong>
                                              <span className="text-primary-light">{num(desc)}</span>
                                            </>
                                          ) : (
                                            <FormattedMessageText text={num(point)} density="compact" />
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </details>
                            )}

                            {/* Suggested Next Step Callout */}
                            {turn.result.followUpResponse.suggestedNextStep && (
                              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-600/20 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-start gap-3">
                                <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
                                <div className="space-y-1">
                                  <span className="font-bold font-anek block">{t('পরবর্তী করণীয় পদক্ষেপ:', 'Recommended Next Step:')}</span>
                                  <p className={answerTextClass(turn.result.followUpResponse.suggestedNextStep, true)}>
                                    {num(turn.result.followUpResponse.suggestedNextStep)}
                                  </p>
                                </div>
                              </div>
                            )}

                            {/* Interactive Suggested Legal Topics */}
                            {turn.result.followUpResponse.suggestedTopics && turn.result.followUpResponse.suggestedTopics.length > 0 && (
                              <div className="pt-3 border-t border-border-light/60 space-y-2.5">
                                <span className="text-xs font-hind text-secondary-light font-semibold flex items-center gap-1.5">
                                  <Sparkles className="h-3 w-3 text-accent-light" />
                                  {t('যেসব আইনি বিষয়ে জানতে পারেন:', 'Suggested legal topics to explore:')}
                                </span>
                                <div className="flex flex-wrap gap-2">
                                  {turn.result.followUpResponse.suggestedTopics.map((topic, tIdx) => (
                                    <button
                                      key={tIdx}
                                      type="button"
                                      onClick={() => {
                                        setInput(topic.query);
                                        if (bottomInputRef.current) {
                                          bottomInputRef.current.focus();
                                        }
                                      }}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-anek font-medium bg-bg-light/90 border border-border-light hover:border-accent-light/50 hover:bg-accent-light/10 text-primary-light transition-all cursor-pointer shadow-2xs group"
                                    >
                                      <span className="group-hover:text-accent-light transition-colors">{topic.title}</span>
                                      <ArrowRight className="h-2.5 w-2.5 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 text-accent-light transition-all" />
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Clickable Statutory Citations */}
                            {streamingTurnId !== turn.id && turn.result.followUpResponse.sourceIds && turn.result.followUpResponse.sourceIds.length > 0 && (
                              <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-border-light/60">
                                <span className="text-xs font-hind text-secondary-light flex items-center gap-1">
                                  <BookOpen className="h-3 w-3" />
                                  {t('যে আইন থেকে নেওয়া:', 'Cited Statutory Provisions:')}
                                </span>
                                {turn.result.followUpResponse.sourceIds.map((sid) => (
                                  <button
                                    key={sid}
                                    type="button"
                                    onClick={() => setSelectedSourceId(sid)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-anek font-semibold bg-accent-light/10 text-accent-light hover:bg-accent-light hover:text-white transition-all cursor-pointer border border-accent-light/20"
                                  >
                                    <SourceChipLabel sid={sid} lang={lang} />
                                    <ArrowRight className="h-2.5 w-2.5 opacity-60" />
                                  </button>
                                ))}
                              </div>
                            )}

                            {/* Optional Draft Offer in follow-up if relevant */}
                            {streamingTurnId !== turn.id && turn.result.draftOffer && (
                              <div className="pt-3 border-t border-border-light/60 flex items-center justify-between gap-3 flex-wrap">
                                <span className="text-xs text-secondary-light font-hind">
                                  {t('এই বিষয়ের আনুষ্ঠানিক আইনি খসড়া ও আবেদনপত্র প্রস্তুত করতে চান?', 'Ready to draft a formal legal petition or application?')}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleGoToDraft(turn.result!.draftOffer!.documentType, turn.result)}
                                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-light text-white text-xs font-cinzel font-bold tracking-wider hover:opacity-90 transition-all cursor-pointer shadow"
                                >
                                  <span>{t('আবেদন তৈরি করুন', 'PREPARE FORMAL DRAFT')}</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}

                            {/* Matched Verified Advocate Recommendation Widget */}
                            {streamingTurnId !== turn.id && (turn.result.followUpResponse.recommendedLawyers && turn.result.followUpResponse.recommendedLawyers.length > 0 ? (
                              <div className="pt-3 border-t border-border-light/70 space-y-3">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <Scale className="h-4 w-4 text-[#825A23]" />
                                    <span className="font-anek font-bold text-xs sm:text-sm text-primary-light">
                                      {t('আপনার ঘটনার সাথে মেলে এমন আইনজীবী:', 'Advocates matched to your situation:')}
                                    </span>
                                  </div>
                                  <Link
                                    href={turn.result.followUpResponse.lawyerDomain ? `/lawyers?topic=${turn.result.followUpResponse.lawyerDomain}` : '/lawyers'}
                                    className="text-xs text-[#825A23] font-bold hover:underline font-anek inline-flex items-center gap-1"
                                  >
                                    <span>{t('সব দেখুন', 'View All')}</span>
                                    <ArrowRight className="h-3 w-3" />
                                  </Link>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                  {turn.result.followUpResponse.recommendedLawyers.map((lawyer) => (
                                    <div
                                      key={lawyer.id}
                                      className="p-3 sm:p-3.5 rounded-2xl border border-[#DDD3C1] dark:border-[#38312B] bg-[#FAF7F0] dark:bg-[#1C1815] hover:border-[#9A6F32]/60 transition-all flex flex-col justify-between space-y-2.5 shadow-2xs"
                                    >
                                      <div className="space-y-1">
                                        <div className="flex items-center justify-between gap-1.5">
                                          <span className="text-xs font-bold font-anek px-2 py-0.5 rounded-full bg-[#9A6F32]/15 text-[#825A23]">
                                            {lawyer.district}
                                          </span>
                                          <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                                            <CheckCircle2 className="h-3 w-3" />
                                            <span>{t('সনদ যাচাইকৃত', 'Verified')}</span>
                                          </span>
                                        </div>

                                        <h5 className="font-anek font-bold text-xs sm:text-sm text-[#231F1C] dark:text-[#F1EDE1] leading-snug">
                                          {lang === 'bn' ? lawyer.nameBn : lawyer.nameEn}
                                        </h5>
                                        <p className="text-xs text-[#5A534A] dark:text-[#B5ADA3] font-hind truncate">
                                          {lawyer.barCouncilId} • {lawyer.experienceYears}+ {t('বছর অভিজ্ঞতা', 'yrs exp')}
                                        </p>
                                        <p className="text-xs text-[#5A534A] dark:text-[#B5ADA3] font-hind line-clamp-1">
                                          📍 {lang === 'bn' ? lawyer.chamberAddressBn : lawyer.chamberAddressEn}
                                        </p>
                                      </div>

                                      <div className="pt-2 border-t border-border-light/60 flex items-center gap-2">
                                        <a
                                          href={`tel:${lawyer.phone}`}
                                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-[#825A23] text-white text-xs font-anek font-bold hover:bg-[#6E4B1C] transition-colors shadow-2xs active-press"
                                        >
                                          <Phone className="h-3 w-3" />
                                          <span>{t('সরাসরি কল', 'Call')} ({lawyer.phone})</span>
                                        </a>
                                        <Link
                                          href={`/lawyers?district=${encodeURIComponent(lawyer.district)}`}
                                          className="inline-flex items-center justify-center py-1.5 px-2.5 rounded-xl border border-border-light bg-surface-cardLight text-xs font-anek font-semibold text-secondary-light hover:text-[#825A23] transition-colors"
                                        >
                                          <span>{t('চেম্বার', 'Chamber')}</span>
                                        </Link>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : (
                              <div className="pt-2 border-t border-border-light/50 flex items-center justify-between gap-2 text-xs font-hind">
                                <span className="text-secondary-light flex items-center gap-1.5">
                                  <Scale className="h-3.5 w-3.5 text-[#825A23]" />
                                  <span>{t('আইনজীবী দরকার? টাকা না থাকলে ১৬৬৯৯।', "Need a lawyer? Can't afford one? Call 16699.")}</span>
                                </span>
                                <Link
                                  href="/lawyers"
                                  className="text-accent-light font-bold hover:underline inline-flex items-center gap-1 font-anek"
                                >
                                  <span>{t('আইনি সাহায্য', 'Legal help')}</span>
                                  <ArrowRight className="h-3 w-3" />
                                </Link>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 sm:p-7 rounded-2xl sm:rounded-3xl border border-border-light bg-surface-cardLight shadow-sm space-y-5 sm:space-y-6 text-primary-light">
                          {/* Top Meta Bar: Issue & Provenance */}
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-light/60 pb-3.5">
                            <div className="flex items-center gap-2.5">
                              <span className="hidden sm:flex p-1 rounded-lg bg-accent-light/10 text-accent-light items-center justify-center w-7 h-7 shrink-0">
                                <Image
                                  src="/images/mylaws-assistant-avatar.png"
                                  alt=""
                                  width={20}
                                  height={20}
                                  className="w-full h-full object-contain"
                                />
                              </span>
                              <span className="text-xs sm:text-sm font-bold text-primary-light font-anek">
                                {num(turn.result.problemSummary?.identifiedIssue) || t('আইনি অধিকার পর্যালোচনা', 'Legal Applicability Review')}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {turn.result.groundingLevel === 'general_guidance' ? (
                                <span
                                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200"
                                  title={t(
                                    'আমাদের যাচাই-করা আইনের তালিকায় এ বিষয়ের নির্দিষ্ট ধারা নেই। এটি সাধারণ তথ্য; সিদ্ধান্তের আগে 16699 নম্বরে বিনামূল্যে আইনি সহায়তা নিন।',
                                    'Our verified law list has no specific section for this. This is general information; call 16699 for free legal aid before acting.'
                                  )}
                                >
                                  <AlertTriangle className="h-3 w-3" />
                                  <span>{t('সাধারণ তথ্য — নির্দিষ্ট ধারা পাওয়া যায়নি', 'General guidance — no specific law section found')}</span>
                                </span>
                              ) : turn.result.isOutOfScope || turn.result.isGreeting || turn.result.isCapability ? (
                                // No law is involved in these replies, so they must not claim a check against verified law.
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-zinc-100 text-zinc-700 border border-zinc-200">
                                  <Cpu className="h-3 w-3" />
                                  <span>{t('সাধারণ উত্তর — আইনি তথ্য নয়', 'General reply — not legal information')}</span>
                                </span>
                              ) : turn.result.engineProvenance === 'online_meta' ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                                  <Cpu className="h-3 w-3" />
                                  <span>{t('এআই-সহায়িত, যাচাই-করা আইনের ধারা থেকে', 'AI-assisted, checked against verified law')}</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-accent-light/10 text-accent-light border border-accent-light/20">
                                  <BookmarkCheck className="h-3 w-3" />
                                  <span>{t('আইনের সাথে মেলানো উত্তর', 'Verified statutory guidance')}</span>
                                </span>
                              )}
                            </div>
                          </div>

                          {/* 1. Conversational Understanding & Empathy with Typewriter Streaming */}
                          <div className="space-y-2">
                            <TypewriterText
                              text={num(
                                (translatedTurns[turn.id]?.isTranslated && translatedTurns[turn.id]?.translatedUnderstanding
                                  ? translatedTurns[turn.id]!.translatedUnderstanding
                                  : turn.result.problemSummary?.understanding) ||
                                  t(
                                    'আপনার বিষয়টি পর্যালোচনা করে এর সাথে প্রযোজ্য আইনি ক্ষেত্র চিহ্নিত করা হয়েছে।',
                                    'We have analyzed your situation and identified the applicable statutory legal path.'
                                  )
                              )}
                              isStreaming={streamingTurnId === turn.id && streamingStage === 'understanding'}
                              onComplete={() => {
                                if (turn.result?.plainLanguageExplanation?.meaning) {
                                  setStreamingStage('meaning');
                                } else {
                                  setStreamingStage('done');
                                  setStreamingTurnId(null);
                                }
                              }}
                              onSkip={() => {
                                setStreamingStage('done');
                                setStreamingTurnId(null);
                              }}
                              isBn={lang === 'bn'}
                            />
                          </div>

                          {/* Clarification Questions (if active in this turn) */}
                          {turn.result.status === 'clarifying' && turn.result.clarificationQuestions && turn.result.clarificationQuestions.length > 0 && (
                            <div className="p-4 sm:p-5 rounded-2xl border border-amber-300 bg-amber-50/70 shadow-2xs space-y-3.5">
                              <div className="flex items-center gap-2 text-amber-900 border-b border-amber-200/80 pb-2.5">
                                <HelpCircle className="h-4 w-4 text-amber-700 shrink-0" />
                                <h4 className="font-anek font-bold text-xs sm:text-sm">
                                  {t('একটা ছোট প্রশ্ন', 'One quick question')}
                                </h4>
                              </div>

                              <div className="space-y-3">
                                {turn.result.clarificationQuestions.map((q: ClarificationQuestion) => (
                                  <div key={q.fieldId} className="space-y-1.5">
                                    <label className="block text-xs font-hind font-semibold text-primary-light">
                                      {t(q.question.bn, q.question.en)}
                                    </label>
                                    {q.importance && (q.importance.bn || q.importance.en) && (
                                      <p className="text-xs font-hind text-secondary-light leading-relaxed">
                                        {t(q.importance.bn, q.importance.en)}
                                      </p>
                                    )}
                                    {q.options && q.options.length > 0 ? (
                                      <div className="flex flex-wrap gap-2">
                                        {q.options.map((opt) => (
                                          <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() =>
                                              setClarificationAnswers((prev) => ({
                                                ...prev,
                                                [q.fieldId]: opt.value,
                                              }))
                                            }
                                            className={`text-xs px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                                              clarificationAnswers[q.fieldId] === opt.value
                                                ? 'border-accent-light bg-accent-light text-white font-medium shadow-xs'
                                                : 'border-border-light bg-surface-light text-secondary-light hover:border-accent-light/60'
                                            }`}
                                          >
                                            {t(opt.label.bn, opt.label.en)}
                                          </button>
                                        ))}
                                      </div>
                                    ) : (
                                      <input
                                        type="text"
                                        value={clarificationAnswers[q.fieldId] || ''}
                                        onChange={(e) =>
                                          setClarificationAnswers((prev) => ({
                                            ...prev,
                                            [q.fieldId]: e.target.value,
                                          }))
                                        }
                                        placeholder={t('এখানে লিখুন...', 'Type here...')}
                                        className="w-full text-xs p-2.5 rounded-lg border border-border-light bg-surface-light text-primary-light focus:outline-none focus:ring-1 focus:ring-accent-light"
                                      />
                                    )}
                                  </div>
                                ))}
                              </div>

                              <div className="pt-1 flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => handleClarificationSubmit(turn.result!)}
                                  className="px-4 py-2 rounded-lg bg-accent-light text-white text-xs font-cinzel font-bold tracking-wider hover:opacity-90 transition-all cursor-pointer shadow"
                                >
                                  {t('তথ্য জমা দিন ও সম্পূর্ণ সমাধান দেখুন', 'SUBMIT & REFRESH ANALYSIS')}
                                </button>
                              </div>
                            </div>
                          )}

                          {/* 2. What the Law Says (আইনের মতে ও সংবিধিবদ্ধ বিধান) */}
                          {turn.result.plainLanguageExplanation && (streamingTurnId !== turn.id || streamingStage !== 'understanding') && (
                            <div className="pt-2 border-t border-border-light/60 space-y-3">
                              <div className="flex items-center gap-2">
                                <BookOpen className="h-4 w-4 text-accent-light shrink-0" />
                                <h4 className="font-anek text-sm sm:text-base font-bold text-primary-light">
                                  {t('আইনের মতে:', 'What the Law Says:')}
                                </h4>
                              </div>

                              <TypewriterText
                                text={num(
                                  translatedTurns[turn.id]?.isTranslated && translatedTurns[turn.id]?.translatedMeaning
                                    ? translatedTurns[turn.id]!.translatedMeaning!
                                    : turn.result.plainLanguageExplanation.meaning
                                )}
                                isStreaming={streamingTurnId === turn.id && streamingStage === 'meaning'}
                                onComplete={() => {
                                  setStreamingStage('done');
                                  setStreamingTurnId(null);
                                }}
                                onSkip={() => {
                                  setStreamingStage('done');
                                  setStreamingTurnId(null);
                                }}
                                className="text-secondary-light"
                                isBn={lang === 'bn'}
                              />

                              {/* Clickable Statutory Sources (Source pills as drawn in user sketch) */}
                              {(() => {
                                const allSourceIds = Array.from(
                                  new Set([
                                    ...(turn.result.explanation?.flatMap((e) => e.sourceIds || []) || []),
                                    ...(turn.result.checklist?.flatMap((c) => c.sourceIds || []) || []),
                                    ...(turn.result.followUpResponse?.sourceIds || []),
                                  ])
                                ).filter(Boolean);

                                if (allSourceIds.length === 0) return null;

                                return (
                                  <div className="flex flex-wrap items-center gap-2 pt-1.5">
                                    <span className="text-xs font-hind text-secondary-light flex items-center gap-1">
                                      <Shield className="h-3 w-3 text-accent-light" />
                                      {t('আইনি উৎস ও ধারা:', 'Statutory Sources:')}
                                    </span>
                                    {allSourceIds.map((sid) => (
                                      <button
                                        key={sid}
                                        type="button"
                                        onClick={() => setSelectedSourceId(sid)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-anek font-semibold bg-accent-light/10 text-accent-light hover:bg-accent-light hover:text-white transition-all cursor-pointer border border-accent-light/20 shadow-2xs"
                                        title={t('মূল সরকারি গেজেট ও ধারা দেখুন', 'View official statutory text')}
                                      >
                                        <SourceChipLabel sid={sid} lang={lang} />
                                        <ArrowRight className="h-2.5 w-2.5 opacity-60" />
                                      </button>
                                    ))}
                                  </div>
                                );
                              })()}

                              {/* Key Caveat / Advice */}
                              {turn.result.plainLanguageExplanation.whatToDoNext && !(turn.result.checklist && turn.result.checklist.length > 0) && (
                                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-600/20 text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                                  <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
                                  <div className="space-y-0.5">
                                    <span className="font-bold block">{t('জরুরি করণীয়:', 'What to do next:')}</span>
                                    <span className={`block ${answerTextClass(
                                      (translatedTurns[turn.id]?.isTranslated && translatedTurns[turn.id]?.translatedWhatToDoNext) ||
                                        turn.result.plainLanguageExplanation.whatToDoNext,
                                      true
                                    )}`}>
                                      {num(
                                        translatedTurns[turn.id]?.isTranslated && translatedTurns[turn.id]?.translatedWhatToDoNext
                                          ? translatedTurns[turn.id]!.translatedWhatToDoNext!
                                          : turn.result.plainLanguageExplanation.whatToDoNext
                                      )}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* 3. Action Steps (আপনি এখন যে পদক্ষেপ নিবেন:-) */}
                          {(streamingTurnId !== turn.id || streamingStage === 'done') && turn.result.checklist && turn.result.checklist.length > 0 && (
                            <div className="pt-2 border-t border-border-light/60 space-y-3.5">
                              <Checklist
                                caseId={turn.result.answerId}
                                steps={
                                  translatedTurns[turn.id]?.isTranslated && translatedTurns[turn.id]?.translatedChecklist
                                    ? turn.result.checklist.map((c, i) => ({ ...c, text: translatedTurns[turn.id]!.translatedChecklist![i] }))
                                    : turn.result.checklist
                                }
                                onOpenSource={(id: string) => setSelectedSourceId(id)}
                                onOpenOffice={(id: string) => setSelectedOfficeId(id)}
                                onStartDraft={(dType, sText) => handleGoToDraft(dType, turn.result, sText)}
                                variant="lineByLine"
                                asDropdown={true}
                                defaultOpen={false}
                              />
                            </div>
                          )}

                          {/* 4. Prepare Formal Draft (আনুষ্ঠানিক খসড়া তৈরি করুন) */}
                          {(streamingTurnId !== turn.id || streamingStage === 'done') && (() => {
                            const offer = turn.result.draftOffer || (() => {
                              const dType = detectDraftType(
                                `${turn.result.problemSummary?.identifiedIssue || ''} ${turn.result.checklist?.map((c) => c.text).join(' ') || ''}`
                              );
                              if (!dType) return null;
                              const meta = DRAFT_CATALOG.find((d) => d.id === dType);
                              if (!meta) return null;
                              return {
                                documentType: dType,
                                documentTitle: t(meta.titleBn, meta.titleEn),
                                description: t(meta.shortDescBn, meta.shortDescEn),
                                prompt: t('আপনি কি এই ঘটনার প্রেক্ষিতে একটি আনুষ্ঠানিক আইনি খসড়া প্রস্তুত করতে চান?', 'Would you like to generate a formal legal draft for this issue?'),
                                missingDetails: [] as string[],
                              };
                            })();

                            if (!offer) return null;

                            return (
                              <div className="pt-3 border-t border-border-light/60">
                                <div className="p-4 sm:p-5 rounded-2xl bg-accent-light/5 border border-accent-light/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <FileText className="h-4 w-4 text-accent-light shrink-0" />
                                      <h4 className="font-anek font-bold text-sm sm:text-base text-primary-light">
                                        {offer.documentTitle}
                                      </h4>
                                    </div>
                                    <p className="font-hind text-xs text-secondary-light">
                                      {offer.description}
                                    </p>
                                    {offer.missingDetails && offer.missingDetails.length > 0 && (
                                      <p className="text-xs text-secondary-light/90 font-hind pt-1">
                                        <span className="font-semibold">{t('প্রয়োজনীয় তথ্য: ', 'Details needed: ')}</span>
                                        {offer.missingDetails.join(' • ')}
                                      </p>
                                    )}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handleGoToDraft(offer.documentType, turn.result)}
                                    className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-accent-light text-white text-xs sm:text-sm font-cinzel font-bold tracking-wider hover:opacity-90 transition-all cursor-pointer shadow hover:shadow-md active-press"
                                  >
                                    <span>{t('আবেদন তৈরি করুন', 'PREPARE A FORMAL DRAFT')}</span>
                                    <ArrowRight className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                            );
                          })()}

                          {/* Verified District Advocate Recommendation */}
                          {(streamingTurnId !== turn.id || streamingStage === 'done') && (turn.result.recommendedLawyers && turn.result.recommendedLawyers.length > 0 ? (
                            <div className="pt-3 border-t border-border-light/70 space-y-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <Scale className="h-4 w-4 text-[#825A23]" />
                                  <span className="font-anek font-bold text-xs sm:text-sm text-primary-light">
                                    {t('আপনার ঘটনার সাথে মেলে এমন আইনজীবী:', 'Advocates matched to your situation:')}
                                  </span>
                                </div>
                                <Link
                                  href="/lawyers"
                                  className="text-xs text-[#825A23] font-bold hover:underline font-anek inline-flex items-center gap-1"
                                >
                                  <span>{t('সব দেখুন', 'View All')}</span>
                                  <ArrowRight className="h-3 w-3" />
                                </Link>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {turn.result.recommendedLawyers.map((lawyer) => (
                                  <div
                                    key={lawyer.id}
                                    className="p-3 sm:p-3.5 rounded-2xl border border-[#DDD3C1] dark:border-[#38312B] bg-[#FAF7F0] dark:bg-[#1C1815] hover:border-[#9A6F32]/60 transition-all flex flex-col justify-between space-y-2.5 shadow-2xs"
                                  >
                                    <div className="space-y-1">
                                      <div className="flex items-center justify-between gap-1.5">
                                        <span className="text-xs font-bold font-anek px-2 py-0.5 rounded-full bg-[#9A6F32]/15 text-[#825A23]">
                                          {lawyer.district}
                                        </span>
                                        <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                                          <CheckCircle2 className="h-3 w-3" />
                                          <span>{t('সনদ যাচাইকৃত', 'Verified')}</span>
                                        </span>
                                      </div>

                                      <h5 className="font-anek font-bold text-xs sm:text-sm text-[#231F1C] dark:text-[#F1EDE1] leading-snug">
                                        {lang === 'bn' ? lawyer.nameBn : lawyer.nameEn}
                                      </h5>
                                      <p className="text-xs text-[#5A534A] dark:text-[#B5ADA3] font-hind truncate">
                                        {lawyer.barCouncilId} • {lawyer.experienceYears}+ {t('বছর অভিজ্ঞতা', 'yrs exp')}
                                      </p>
                                      <p className="text-xs text-[#5A534A] dark:text-[#B5ADA3] font-hind line-clamp-1">
                                        📍 {lang === 'bn' ? lawyer.chamberAddressBn : lawyer.chamberAddressEn}
                                      </p>
                                    </div>

                                    <div className="pt-2 border-t border-border-light/60 flex items-center gap-2">
                                      <a
                                        href={`tel:${lawyer.phone}`}
                                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-[#825A23] text-white text-xs font-anek font-bold hover:bg-[#6E4B1C] transition-colors shadow-2xs active-press"
                                      >
                                        <Phone className="h-3 w-3" />
                                        <span>{t('সরাসরি কল', 'Call')} ({lawyer.phone})</span>
                                      </a>
                                      <Link
                                        href={`/lawyers?district=${encodeURIComponent(lawyer.district)}`}
                                        className="inline-flex items-center justify-center py-1.5 px-2.5 rounded-xl border border-border-light bg-surface-cardLight text-xs font-anek font-semibold text-secondary-light hover:text-[#825A23] transition-colors"
                                      >
                                        <span>{t('চেম্বার', 'Chamber')}</span>
                                      </Link>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div className="pt-3 border-t border-border-light/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#9A6F32]/5 border border-[#9A6F32]/20">
                              <div className="flex items-start sm:items-center gap-2.5">
                                <Scale className="h-4 w-4 text-[#825A23] shrink-0 mt-0.5 sm:mt-0" />
                                <div className="text-xs font-hind">
                                  <span className="font-bold text-[#231F1C] dark:text-[#F1EDE1] block sm:inline mr-1.5 font-anek">
                                    {t('আইনজীবী দরকার?', 'Need a lawyer?')}
                                  </span>
                                  <span className="text-[#5A534A] dark:text-[#B5ADA3]">
                                    {t('টাকা না থাকলে ১৬৬৯৯ নম্বরে ফোন করুন বা জেলা জজ আদালতের লিগ্যাল এইড অফিসে যান।', "Can't afford one? Call 16699 or visit the legal aid office at your district judge court.")}
                                  </span>
                                </div>
                              </div>

                              <Link
                                href="/lawyers"
                                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#9A6F32]/30 bg-surface-cardLight text-xs font-anek font-bold text-[#825A23] hover:bg-[#825A23] hover:text-white transition-all shadow-2xs"
                              >
                                <span>{t('আইনি সাহায্য', 'Legal help')}</span>
                                <ArrowRight className="h-3 w-3" />
                              </Link>
                            </div>
                          ))}
                        </div>
                      )
                    ) : null}
                  </div>
                )}
              </div>
            ))}

            {urgentPanel}

            {/* In-flight Animated Multi-Stage Legal Reasoning Indicator */}
            {(status === 'submitted' || status === 'finding_sources') && (
              <LegalReasoningIndicator />
            )}

            {/* Scroll Anchor */}
            <div ref={chatEndRef} />
          </div>
        )}
      </main>

      {/* ============================================================
          FIXED BOTTOM CHAT DOCK (Claude & ChatGPT Mobile App Style)
          Floats cleanly above MobileBottomNav on mobile, docks at bottom on desktop.
          ============================================================ */}
      {isChatMode && (
        <div className="fixed bottom-[calc(3.85rem+env(safe-area-inset-bottom,0px))] lg:bottom-0 left-0 right-0 z-30 pointer-events-none pb-1 md:pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3 bg-gradient-to-t from-bg-light/95 via-bg-light/80 to-transparent">
          <div className="max-w-3xl mx-auto px-2.5 sm:px-4 w-full pointer-events-auto">
            {/* Docked Asking Card */}
            <div className="composer-card composer-dock rounded-2xl sm:rounded-3xl border border-zinc-200/90 bg-white/95 backdrop-blur-md p-2 sm:p-2.5">
              <div className="flex items-end gap-1.5 sm:gap-2">
                {/* Quick Action: Start New Case */}
                <button
                  type="button"
                  onClick={handleClearCase}
                  data-testid="dock-new-chat"
                  className="tap-target h-9 shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full w-9 sm:w-auto sm:pl-2.5 sm:pr-3.5 bg-zinc-100 hover:bg-zinc-900 text-zinc-700 hover:text-white border border-zinc-200/80 hover:border-zinc-900 transition-all active:scale-95 cursor-pointer shadow-2xs group"
                  title={t('এই আলোচনা বন্ধ করে নতুন চ্যাট শুরু করুন', 'Close this conversation and start a new chat')}
                  aria-label={t('নতুন চ্যাট শুরু করুন', 'Start a new chat')}
                >
                  <Plus className="h-4 w-4 stroke-[2.2] group-hover:rotate-90 transition-transform duration-200" />
                  <span className="hidden sm:inline text-xs font-semibold font-hind whitespace-nowrap">{t('নতুন চ্যাট', 'New chat')}</span>
                </button>

                {/* Auto-expanding Input Area */}
                <div className="flex-1 relative flex items-center min-w-0">
                  <textarea
                    ref={bottomInputRef}
                    rows={1}
                    value={input}
                    onInput={handleTextareaInput}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey && (typeof window === 'undefined' || window.innerWidth > 768)) {
                        e.preventDefault();
                        if (status !== 'submitted' && status !== 'finding_sources' && input.trim()) {
                          handleAsk();
                        }
                      }
                    }}
                    placeholder={t(
                      'অনুসরণমূলক প্রশ্ন বা তথ্য লিখুন...',
                      'Ask a follow-up question...'
                    )}
                    className="w-full resize-none border-none bg-transparent px-2.5 py-1.5 text-base sm:text-sm text-primary-light placeholder:text-secondary-light/80 focus:outline-none min-h-[38px] max-h-[140px] leading-relaxed"
                  />
                </div>

                {/* Prominent Send Button (Always visible on the right!) */}
                <button
                  type="button"
                  disabled={status === 'submitted' || status === 'finding_sources' || !input.trim()}
                  onClick={() => handleAsk()}
                  className={`tap-target h-9 w-9 sm:h-9.5 sm:w-9.5 rounded-full flex items-center justify-center transition-all shrink-0 ${
                    status === 'submitted' || status === 'finding_sources' || !input.trim()
                      ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 cursor-not-allowed'
                      : 'send-ready bg-black text-white hover:bg-zinc-800 shadow-md hover:shadow-lg active:scale-95 cursor-pointer'
                  }`}
                  title={t('পাঠান', 'Send')}
                  aria-label={t('প্রশ্ন পাঠান', 'Send message')}
                >
                  {status === 'submitted' || status === 'finding_sources' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-zinc-500" />
                  ) : (
                    <ArrowUp className="h-4 w-4 stroke-[2.5]" />
                  )}
                </button>
              </div>

              {/* Sleek Context & Quota Row */}
              <div className="flex items-center justify-between pt-1.5 mt-1 border-t border-zinc-200/60 px-1 text-xs text-zinc-500">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={fetchHistory}
                    className="tap-target inline-flex items-center gap-1 font-hind text-zinc-500 hover:text-black transition-colors cursor-pointer text-xs group"
                  >
                    <History className="h-3 w-3 text-zinc-500 group-hover:text-black" />
                    <span>{t('ইতিহাস', 'History')}</span>
                  </button>
                  {user && (
                    <>
                      <span className="text-border-light/60">•</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (remainingQuestions <= 0) {
                            setQuotaModalOpen(true);
                          }
                        }}
                        className={`font-hind text-xs sm:text-xs transition-colors ${
                          remainingQuestions <= 0
                            ? 'text-amber-600 dark:text-amber-400 font-bold hover:underline cursor-pointer'
                            : 'text-secondary-light/80'
                        }`}
                        title={remainingQuestions <= 0 ? t('বিস্তারিত দেখুন', 'View quota details') : undefined}
                      >
                        {t(`আজ বাকি ${formattedRemaining}/${formattedDailyLimit}`, `Quota: ${formattedRemaining}/${formattedDailyLimit} left`)}
                      </button>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="hidden md:inline text-xs text-secondary-light/80 font-hind">
                    {t('Shift+Enter নতুন লাইনের জন্য', 'Shift+Enter for newline')}
                  </span>
                </div>
              </div>
            </div>

            {/* Discreet Disclaimer below dock (Desktop only) */}
            <p className="text-center text-xs sm:text-xs text-secondary-light/80 font-hind mt-1.5 hidden md:block">
              {t(
                'উত্তরগুলো সরকারি আইনের পাঠ থেকে তৈরি। আদালতে ব্যবহারের আগে মূল আইন মিলিয়ে নিন।',
                'MyLaws analyzes official statutory gazettes. Verify official legal gazettes for formal court proceedings.'
              )}
            </p>
          </div>
        </div>
      )}

      {/* Floating Scroll To Bottom Button (Claude Style) */}
      {showScrollBottom && (
        <button
          type="button"
          onClick={scrollToBottom}
          className="fixed bottom-[calc(11rem+env(safe-area-inset-bottom,0px))] lg:bottom-36 left-1/2 -translate-x-1/2 z-40 p-2.5 rounded-full bg-surface-cardLight/95 backdrop-blur-md border border-border-light shadow-lg hover:bg-surface-light hover:border-accent-light text-primary-light active-press transition-all cursor-pointer animate-in fade-in zoom-in-95 duration-150"
          title={t('নিচে যান', 'Scroll to bottom')}
        >
          <ChevronDown className="h-4 w-4 text-accent-light" />
        </button>
      )}

      {/* Desktop footer shown only before conversation starts */}
      {!isChatMode && <div className="hidden md:block"><Footer /></div>}

      {/* Question & Conversation History Drawer (Local Storage & Cloud Sync with Privacy Deletion) */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/50 backdrop-blur-xs transition-opacity"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setHistoryOpen(false);
              setIsSelectMode(false);
              setSelectedIds([]);
            }
          }}
        >
          <div className="h-full w-full max-w-md bg-surface-light border-l border-border-light shadow-2xl p-5 sm:p-6 flex flex-col justify-between animate-in slide-in-from-right duration-200 overflow-hidden">
            <div className="flex-1 flex flex-col min-h-0">
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-border-light pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-900 border border-zinc-200">
                    <History className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-cinzel text-xs font-bold tracking-wider text-primary-light">
                      {t('কথোপকথনের ইতিহাস', 'CONVERSATION HISTORY')}
                    </h3>
                    <p className="text-xs text-secondary-light font-hind">
                      {t('স্থানীয় ও ক্লাউড সংরক্ষিত সংবেদনশীল তথ্য নিয়ন্ত্রণ', 'Manage locally & cloud saved inquiries')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHistoryOpen(false);
                    setIsSelectMode(false);
                    setSelectedIds([]);
                  }}
                  className="rounded-lg p-1.5 text-secondary-light hover:text-black hover:bg-zinc-200/60 transition-colors cursor-pointer"
                  aria-label={t('ইতিহাস বন্ধ করুন', 'Close History')}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Privacy Confirmation Alert Banner */}
              {privacyMessage && (
                <div className="mt-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in duration-200">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="font-medium font-hind text-xs leading-snug">{privacyMessage}</span>
                </div>
              )}

              {/* Tab Selector: Locally Saved vs Cloud Sync */}
              <div className="flex items-center gap-1 p-1 mt-3 rounded-xl bg-bg-light border border-border-light/80 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setHistoryTab('local');
                    setSelectedIds([]);
                  }}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-semibold font-hind transition-all cursor-pointer ${
                    historyTab === 'local'
                      ? 'bg-white text-primary-light shadow-2xs border border-border-light/60 font-bold'
                      : 'text-secondary-light hover:text-primary-light'
                  }`}
                >
                  <Laptop className="h-3.5 w-3.5 text-zinc-700" />
                  <span>{t('এই ডিভাইসে রাখা', 'Locally Saved')}</span>
                  <span className="ml-1 px-1.5 py-0.2 rounded-full text-xs font-mono bg-zinc-100 text-zinc-800 font-bold">
                    {num(String(localConversations.length))}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setHistoryTab('cloud');
                    setSelectedIds([]);
                    if (!user) {
                      openAuthModal('login', t('ক্লাউড ইতিহাস দেখতে সাইন ইন করুন।', 'Please sign in to see the history kept in your account.'));
                    }
                  }}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-semibold font-hind transition-all cursor-pointer ${
                    historyTab === 'cloud'
                      ? 'bg-white text-primary-light shadow-2xs border border-border-light/60 font-bold'
                      : 'text-secondary-light hover:text-primary-light'
                  }`}
                >
                  <Cloud className="h-3.5 w-3.5 text-zinc-700" />
                  <span>{t('অ্যাকাউন্টে রাখা', 'Cloud Sync')}</span>
                  {historyItems.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 rounded-full text-xs font-mono bg-zinc-100 text-zinc-800 font-bold">
                      {num(String(historyItems.length))}
                    </span>
                  )}
                </button>
              </div>

              {/* Privacy Management Action Bar (Selection & Delete) */}
              <div className="flex items-center justify-between pt-2.5 pb-1 text-xs">
                {isSelectMode ? (
                  <div className="w-full flex items-center justify-between gap-2 p-1.5 rounded-xl bg-zinc-100/80 border border-zinc-200">
                    <button
                      type="button"
                      onClick={handleSelectAll}
                      className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800 hover:text-black cursor-pointer px-2 py-1 rounded"
                    >
                      {selectedIds.length > 0 &&
                      selectedIds.length ===
                        (historyTab === 'local' ? localConversations.length : historyItems.length) ? (
                        <CheckSquare className="h-4 w-4 text-black" />
                      ) : (
                        <Square className="h-4 w-4 text-zinc-500" />
                      )}
                      <span>
                        {selectedIds.length > 0 &&
                        selectedIds.length ===
                          (historyTab === 'local' ? localConversations.length : historyItems.length)
                          ? t('সব আনসিলেক্ট', 'Deselect All')
                          : t('সব সিলেক্ট', 'Select All')}
                      </span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={selectedIds.length === 0 || isDeleting}
                        onClick={handleDeleteSelected}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-xs cursor-pointer"
                      >
                        {isDeleting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                        <span>{t(`মুছুন (${num(String(selectedIds.length))})`, `Delete (${selectedIds.length})`)}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsSelectMode(false);
                          setSelectedIds([]);
                        }}
                        className="px-2 py-1 text-xs text-secondary-light hover:text-black cursor-pointer"
                      >
                        {t('বাতিল', 'Cancel')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="w-full flex items-center justify-between px-1">
                    <button
                      type="button"
                      onClick={() => setIsSelectMode(true)}
                      disabled={
                        (historyTab === 'local' ? localConversations.length : historyItems.length) === 0
                      }
                      className="inline-flex items-center gap-1.5 text-secondary-light hover:text-black font-hind text-xs font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <CheckSquare className="h-3.5 w-3.5 text-zinc-600" />
                      <span>{t('সিলেক্ট করে মুছুন', 'Select & Delete')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowConfirmWipe(true)}
                      disabled={localConversations.length === 0 && historyItems.length === 0}
                      className="inline-flex items-center gap-1 text-red-600/80 hover:text-red-700 font-hind text-xs font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>{t('সকল তথ্য মুছুন', 'Purge All')}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Conversation List / Content Area */}
              <div className="mt-2 flex-1 overflow-y-auto pr-1 space-y-2.5 min-h-0">
                {historyTab === 'local' ? (
                  localConversations.length === 0 ? (
                    <div className="py-14 flex flex-col items-center justify-center text-center px-4">
                      <div className="h-12 w-12 rounded-full bg-zinc-100 flex items-center justify-center mb-3 text-zinc-400">
                        <MessageSquare className="h-5 w-5" />
                      </div>
                      <p className="text-xs font-bold text-primary-light mb-1">
                        {t('কোনো সংরক্ষিত আলোচনা নেই', 'No Saved Conversations')}
                      </p>
                      <p className="text-xs text-secondary-light max-w-xs leading-relaxed font-hind">
                        {t(
                          'আপনার প্রশ্ন ও উত্তর শুধু এই ব্রাউজারে থাকে।',
                          'Your inquiries and follow-ups are automatically saved privately in this browser.'
                        )}
                      </p>
                    </div>
                  ) : (
                    localConversations.map((conv) => {
                      const isActive = getActiveConversationId() === conv.id;
                      const isSelected = selectedIds.includes(conv.id);
                      const firstUserTurn = conv.turns.find((t) => t.role === 'user');
                      const lastAssistantTurn = [...conv.turns].reverse().find((t) => t.role === 'assistant');
                      const title = conv.title || firstUserTurn?.content || 'Legal Inquiry';

                      return (
                        <div
                          key={conv.id}
                          onClick={() => {
                            if (isSelectMode) {
                              handleToggleSelectId(conv.id);
                              return;
                            }
                            setHistoryOpen(false);
                            setChatTurns(conv.turns);
                            setActiveConversationId(conv.id);
                            setStatus('ready');
                          }}
                          className={`group relative rounded-xl border p-3 space-y-2 transition-all cursor-pointer ${
                            isSelected
                              ? 'border-red-500 bg-red-50/20 ring-1 ring-red-500/20'
                              : isActive
                              ? 'border-zinc-900 bg-white ring-1 ring-zinc-900/10 shadow-xs'
                              : 'border-border-light bg-surface-cardLight hover:border-zinc-400 hover:shadow-2xs'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              {isSelectMode && (
                                <div
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleSelectId(conv.id);
                                  }}
                                  className="cursor-pointer"
                                >
                                  {isSelected ? (
                                    <CheckSquare className="h-4 w-4 text-red-600" />
                                  ) : (
                                    <Square className="h-4 w-4 text-zinc-400 hover:text-black" />
                                  )}
                                </div>
                              )}
                              <div className="flex items-center gap-1.5 text-secondary-light font-hind">
                                <Clock className="h-3 w-3 text-zinc-500" />
                                <span>
                                  {`${new Date(conv.updatedAt || conv.createdAt).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { month: 'short', day: 'numeric' })}, ${timeLabel(conv.updatedAt || conv.createdAt, lang)}`}
                                </span>
                                <span>•</span>
                                <span className="font-mono text-xs">
                                  {t(`${num(String(conv.turns.length))}টি বার্তা`, `${conv.turns.length} msgs`)}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                              {isActive && !isSelectMode && (
                                <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.2 text-xs font-bold">
                                  {t('বর্তমান', 'Current')}
                                </span>
                              )}
                              {!isSelectMode && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSingle(conv.id)}
                                  className="p-1 rounded text-secondary-light/60 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                  title={t('এই ডিভাইস ও অ্যাকাউন্ট থেকে মুছুন', 'Delete from both local and cloud')}
                                  aria-label={t('আলোচনা মুছুন', 'Delete conversation')}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="text-xs font-semibold text-primary-light line-clamp-2">
                            {title}
                          </p>

                          {lastAssistantTurn && (
                            <p className="text-xs text-secondary-light line-clamp-2 font-hind italic">
                              &ldquo;
                              {lastAssistantTurn.result?.problemSummary?.understanding ||
                                lastAssistantTurn.result?.followUpResponse?.directAnswer ||
                                lastAssistantTurn.result?.plainLanguageExplanation?.meaning ||
                                lastAssistantTurn.content}
                              &rdquo;
                            </p>
                          )}
                        </div>
                      );
                    })
                  )
                ) : (
                  <>
                  {/* Cloud saving is opt-in; the switch sits where the saved items are. */}
                  <label className="flex items-start gap-2.5 p-2.5 mb-2 rounded-xl border border-border-light bg-bg-light cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 accent-accent-light shrink-0"
                      checked={saveHistory}
                      onChange={(e) => setSaveHistory(e.target.checked)}
                      data-testid="drawer-save-history-toggle"
                    />
                    <span className="text-xs font-hind leading-relaxed">
                      <span className="block font-semibold text-primary-light">
                        {t('নতুন প্রশ্ন আমার অ্যাকাউন্টে রাখুন', 'Save new questions to my account')}
                      </span>
                      <span className="block text-secondary-light">
                        {saveHistory
                          ? t('চালু: অন্য ডিভাইস থেকেও দেখতে পাবেন। ৯০ দিন পর নিজে থেকে মুছে যায়।', 'On: you can see them from other devices. They are deleted after 90 days.')
                          : t('বন্ধ: নতুন প্রশ্ন শুধু এই ব্রাউজারে থাকে।', 'Off: new questions stay only in this browser.')}
                      </span>
                    </span>
                  </label>
                  {historyLoading ? (
                    <div className="py-12 flex flex-col items-center justify-center text-secondary-light text-xs gap-2">
                      <Loader2 className="h-5 w-5 animate-spin text-accent-light" />
                      <span>{t('তথ্য লোড হচ্ছে...', 'Loading cloud history...')}</span>
                    </div>
                  ) : historyItems.length === 0 ? (
                    <div className="py-12 text-center text-xs text-secondary-light font-hind">
                      {t('ক্লাউডে কোনো সংরক্ষিত প্রশ্ন পাওয়া যায়নি।', 'No recorded cloud queries found.')}
                    </div>
                  ) : (
                    historyItems.map((item) => {
                      const isSelected = selectedIds.includes(item.id);

                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl border p-3 space-y-2 transition-all cursor-pointer ${
                            isSelected
                              ? 'border-red-500 bg-red-50/20 ring-1 ring-red-500/20'
                              : 'border-border-light bg-bg-light/60 hover:border-zinc-400'
                          }`}
                          onClick={() => {
                            if (isSelectMode) {
                              handleToggleSelectId(item.id);
                              return;
                            }
                            setHistoryOpen(false);
                            const cached = findStoredConversation(item.id, item.question);
                            if (cached && cached.turns && cached.turns.length > 0) {
                              setChatTurns(cached.turns);
                              setActiveConversationId(cached.id);
                              setStatus('ready');
                              return;
                            }
                            handleAsk(item.question);
                          }}
                        >
                          <div className="flex items-center justify-between text-xs text-secondary-light">
                            <div className="flex items-center gap-2">
                              {isSelectMode && (
                                <div
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleSelectId(item.id);
                                  }}
                                  className="cursor-pointer"
                                >
                                  {isSelected ? (
                                    <CheckSquare className="h-4 w-4 text-red-600" />
                                  ) : (
                                    <Square className="h-4 w-4 text-zinc-400 hover:text-black" />
                                  )}
                                </div>
                              )}
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3 text-accent-light" />
                                {`${new Date(item.createdAt).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { month: 'short', day: 'numeric' })}, ${timeLabel(item.createdAt, lang)}`}
                              </span>
                            </div>

                            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                              <span className="uppercase text-xs px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-800 font-cinzel font-semibold">
                                {item.engineProvenance}
                              </span>
                              {!isSelectMode && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSingle(item.id)}
                                  className="p-1 rounded text-secondary-light/60 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                  title={t('ক্লাউড ও লোকাল থেকে মুছুন', 'Delete from cloud & local')}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-xs font-semibold text-primary-light line-clamp-2">
                            {item.question}
                          </p>
                        </div>
                      );
                    })
                  )
                  }
                  </>
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-border-light flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setHistoryOpen(false);
                  setIsSelectMode(false);
                  setSelectedIds([]);
                  handleClearCase();
                }}
                className="inline-flex items-center gap-1.5 text-primary-light hover:text-black font-semibold font-hind cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t('নতুন আলোচনা শুরু করুন', 'Start New Conversation')}</span>
              </button>

              <span className="text-xs text-secondary-light/80 font-mono">
                {t(`${num(String(localConversations.length))}টি রাখা আছে`, `${localConversations.length} saved locally`)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Complete Privacy Wipe */}
      {showConfirmWipe && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) setShowConfirmWipe(false);
          }}
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 border border-zinc-200 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-primary-light">
                  {t('সকল সংবেদনশীল তথ্য মুছবেন?', 'Wipe All Sensitive Data?')}
                </h4>
                <p className="text-xs text-secondary-light font-hind">
                  {t('ডিভাইস ও ক্লাউড উভয় স্থান থেকে স্থায়ীভাবে মুছে যাবে।', 'Permanently purges from both local device and cloud.')}
                </p>
              </div>
            </div>

            <p className="text-xs text-secondary-light/90 leading-relaxed font-hind bg-zinc-50 p-3 rounded-xl border border-zinc-200/60">
              {t(
                'আপনার আগের সব প্রশ্ন ও আলোচনা এই ব্রাউজার ও আপনার অ্যাকাউন্ট থেকে মুছে যাবে। পরে আর ফেরানো যাবে না।',
                'All your legal questions, generated drafts, and conversation threads will be permanently wiped from both local storage and cloud database. This cannot be undone.'
              )}
            </p>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setShowConfirmWipe(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                {t('বাতিল', 'Cancel')}
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handlePurgeAllHistory}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                <span>{t('হ্যাঁ, সম্পূর্ণ মুছুন', 'Yes, Wipe Everything')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Source Drawer */}
      <SourceDrawer
        sourceId={selectedSourceId}
        onClose={() => setSelectedSourceId(null)}
      />

      {/* Office Modal */}
      <OfficeModal
        officeId={selectedOfficeId}
        onClose={() => setSelectedOfficeId(null)}
      />

      {/* Quota Exceeded Pop-up Modal */}
      <QuotaExceededModal
        isOpen={quotaModalOpen}
        onClose={() => setQuotaModalOpen(false)}
        dailyLimit={dailyLimit}
      />
    </div>
  );
}

export default function AskPage() {
  return <AskContent />;
}
