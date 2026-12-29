'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/components/AppContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { EvidencePhotos } from '@/components/EvidencePhotos';
import {
  prepareDraftDocument,
  assembleDraftPlainText,
  getDraftFields,
  getActiveDraftFields,
  canonicalDraftFieldKey,
  resolveDraftValues,
  getDraftTitle,
  getDefaultRecipient,
  DRAFT_CATALOG,
  type DraftTypeMetadata,
} from '@/lib/drafts';
import { draftWarnings } from '@/lib/draftWarnings';
import { exportElementToA4Pdf } from '@/lib/pdf';
import { attachmentsText, evidenceCaption, type EvidencePhoto } from '@/lib/evidence';
import { dateLabel } from '@/lib/sectionLabel';
import type { DocumentType, DraftDocument, DraftFacts, FactValue } from '@/types/contracts';
import {
  FileText,
  Printer,
  Download,
  Copy,
  Check,
  Eye,
  Edit3,
  Scale,
  Building,
  Shield,
  FileCheck2,
  ChevronDown,
  User,
  MapPin,
  HelpCircle,
  Sparkles,
  AlertCircle,
} from 'lucide-react';

/** Answers that mean the same in every application. */
const CARRIED_FIELDS = ['contact', 'nidNumber', 'name', 'fatherOrHusbandName', 'motherName', 'dateOfBirth', 'address', 'permanentAddress', 'chronology', 'applicationDate'];

export default function DraftsPage() {
  const { lang, t, num } = useApp();

  // A first visit opens on the template list (the general diary underneath), not on one sensitive form.
  const [docType, setDocType] = useState<DocumentType>('gd');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  // null = not touched yet: the list is open from tablet width up and closed on phones, where it would push
  // the form several screens down. CSS decides, so the first paint is already right.
  const [templateListOpen, setTemplateListOpen] = useState<boolean | null>(null);
  const templateBarRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState<Record<string, string>>({
    name: '',
    contact: '',
    address: '',
    recipient: getDefaultRecipient('gd'),
    respondent: '',
    place: '',
    date: '',
    role: '',
    period: '',
    amount: '',
    khatianDag: '',
    institution: '',
    documentDetails: '',
    wrongEntry: '',
    correctEntry: '',
    chronology: '',
    assistance: '',
    attachments: '',
    applicationDate: dateLabel(new Date().toISOString(), 'bn'), // the drafts are always in Bangla
  });

  const [reviewed, setReviewed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  // Evidence photos live only here, in memory: never uploaded, stored or logged.
  const [photos, setPhotos] = useState<EvidencePhoto[]>([]);
  const [photosBusy, setPhotosBusy] = useState(false);

  // Mobile view tab toggle: 'edit' or 'preview'
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');

  const printRef = useRef<HTMLDivElement>(null);
  const answersByType = useRef<Partial<Record<DocumentType, Record<string, string>>>>({});

  const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
  const toAsciiDigits = (s: string) => s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
  const isShortPureQuestion = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return false;
    const words = trimmed.split(/\s+/).length;
    if (words >= 12) return false;
    return trimmed.endsWith('?') || /কী\s*করব|কি\s*করব|কীভাবে|কিভাবে|\b(?:how\s+do\s+i|what\s+should\s+i)\b/iu.test(trimmed);
  };

  // Load any pending draft from session storage (e.g. if navigated from /ask), or open the template a topic
  // page linked to (/drafts?type=gd).
  useEffect(() => {
    const linked = DRAFT_CATALOG.find((d) => d.id === new URLSearchParams(window.location.search).get('type'));
    if (linked) {
      setDocType(linked.id);
      setTemplateListOpen(false);
      setFormData((prev) => ({ ...prev, recipient: getDefaultRecipient(linked.id) }));
      return;
    }
    try {
      const stored = sessionStorage.getItem('mylaws_pending_draft');
      if (stored) {
        const parsed = JSON.parse(stored);
        const draftType: DocumentType = DRAFT_CATALOG.some((d) => d.id === parsed.type) ? parsed.type : 'gd';
        if (parsed.type && DRAFT_CATALOG.some((d) => d.id === parsed.type)) {
          setDocType(parsed.type);
          setTemplateListOpen(false);
          setFormData((prev) => ({
            ...prev,
            recipient: getDefaultRecipient(parsed.type),
          }));
        }
        setFormData((prev) => {
          const updated: Record<string, string> = { ...prev };
          const defaultRecipient = getDefaultRecipient(draftType);
          if (parsed.facts && Array.isArray(parsed.facts)) {
            const saved = resolveDraftValues(draftType, parsed.facts.filter((f: FactValue) => f?.fieldId && f.value));
            for (const [key, value] of Object.entries(saved)) {
              if (value.trim()) updated[key] = value;
            }
          }
          // Facts the citizen wrote in the chat fill only fields that are still empty
          // (or replace the generic default recipient when a specific Thana/district was extracted).
          if (parsed.extracted && typeof parsed.extracted === 'object') {
            for (const [k, v] of Object.entries(parsed.extracted as Record<string, unknown>)) {
              const key = canonicalDraftFieldKey(k, draftType);
              if (typeof v !== 'string' || !v.trim()) continue;
              const isGenericRecipient = key === 'recipient' && (!updated[key]?.trim() || updated[key] === defaultRecipient);
              if (!updated[key]?.trim() || isGenericRecipient) {
                updated[key] = v.trim();
              }
            }
          }
          if (typeof parsed.query === 'string' && parsed.query.trim() && !updated.chronology && !isShortPureQuestion(parsed.query)) {
            updated.chronology = parsed.query.trim();
          }
          return updated;
        });
      }
    } catch {}
  }, []);

  const handleTypeChange = (newType: DocumentType) => {
    if (newType !== docType) {
      // Only who the person is and their story go along. An amount, date or opponent typed for one application would
      // mean something else in another; they are kept here and come back if the person returns to that application.
      answersByType.current[docType] = formData;
      const back = answersByType.current[newType];
      const carried = Object.fromEntries(CARRIED_FIELDS.filter((k) => formData[k]?.trim()).map((k) => [k, formData[k]]));
      setDocType(newType);
      setFormData({ recipient: getDefaultRecipient(newType), ...back, ...carried });
    }
    setTemplateListOpen(false); // smoothly collapse once chosen
    // On phones the list is long: bring the chosen application back into view once the list has closed.
    if (window.matchMedia('(max-width: 639px)').matches) {
      window.requestAnimationFrame(() => templateBarRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' }));
    }
    setReviewed(false);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setReviewed(false); // Invalidate review status upon editing
  };

  const handlePhotosChange = (update: (prev: EvidencePhoto[]) => EvidencePhoto[]) => {
    setPhotos(update);
    setReviewed(false);
  };

  // Build a plain values map for active conditional fields (e.g. GD subtypes).
  const currentValues: Record<string, string> = {};
  for (const { key } of getDraftFields(docType)) {
    const typed = formData[key] ?? '';
    currentValues[key] = key === 'attachments' ? attachmentsText(typed, photos) : typed;
  }

  const activeFields = getActiveDraftFields(docType, currentValues);
  const activeRequiredKeys = activeFields.filter((f) => f.required).map((f) => f.key);
  const fieldSpec = new Map(activeFields.map((f) => [f.key, f]));

  // Only the active fields for this template & subtype enter the document.
  const currentFacts: DraftFacts = {
    fields: activeFields.map(({ key }) => {
      const value = currentValues[key] ?? '';
      return {
        fieldId: key,
        value,
        status: value.trim() ? 'user_confirmed' : 'unknown',
        provenance: 'user_editor',
      };
    }),
  };

  const doc: DraftDocument = prepareDraftDocument(docType, currentFacts);
  const isComplete = doc.unresolvedPlaceholders.length === 0;
  const hasBracketRecipient = (currentValues.recipient ?? '').includes('[');

  const filledCount = activeRequiredKeys.filter(
    (f) => !doc.unresolvedPlaceholders.includes(f)
  ).length;
  const progressPercent = activeRequiredKeys.length
    ? Math.min(100, Math.round((filledCount / activeRequiredKeys.length) * 100))
    : 100;

  const activeMetadata = DRAFT_CATALOG.find((d) => d.id === docType) || DRAFT_CATALOG[0];

  const filteredCatalog = DRAFT_CATALOG.filter((d) => {
    if (selectedCategory === 'all') return true;
    return d.category === selectedCategory;
  });

  // Group this template's active fields into clear, auto-numbered steps (subtype selector first).
  const TYPE_FIELDS = new Set([
    'gdKind', 'lostDocType', 'mutationBasis', 'correctionFor', 'custodyStatus', 'employmentStatus', 'boardDocs', 'filedInTime',
    'noticeMode', 'marriageStatus',
  ]);
  const PARTY_FIELDS = new Set([
    'name', 'fatherOrHusbandName', 'motherName', 'dateOfBirth', 'nidNumber', 'contact', 'address', 'permanentAddress',
    'respondent', 'respondentFather', 'respondentAddress', 'childrenDetails', 'filer',
    'occupation', 'registeredPerson', 'previousOwner',
  ]);
  const SUBJECT_DETAIL_FIELDS = new Set([
    'phoneBrandModel', 'phoneImei1', 'phoneImei2', 'phoneColor', 'phoneSim',
    'lostDocNumber', 'lostDocIssuer', 'lostItem', 'foundItem',
    'missingPersonName', 'missingPersonDesc', 'missingClothes', 'missingPhone', 'threatChannel',
    'productDetails', 'deedDetails', 'divorceDetails',
  ]);
  const PLACE_FIELDS = new Set([
    'recipient', 'institution', 'place', 'date', 'incidentTime', 'arrestDate', 'caseNo', 'sections',
    'offenceBailability', 'role', 'period', 'khatianDag', 'valuation', 'chequeNo', 'presentDate', 'dishonourDate', 'applicationDate',
    'jobEndDate', 'familyJurisdiction', 'propertyInArea',
  ]);
  const isPapersField = (k: string) => k === 'attachments' || k.startsWith('papers');
  const keys = activeFields.map((f) => f.key);
  const rawGroups = [
    {
      id: 'type',
      icon: FileCheck2,
      titleBn: docType === 'gd' ? 'জিডির ধরন নির্বাচন' : 'আপনার পরিস্থিতি',
      titleEn: docType === 'gd' ? 'Select GD Type' : 'Your Situation',
      fields: keys.filter((k) => TYPE_FIELDS.has(k)),
    },
    {
      id: 'parties',
      icon: User,
      titleBn: 'পক্ষগণের পরিচয় ও বিবরণ',
      titleEn: 'Parties & Identity',
      fields: keys.filter((k) => PARTY_FIELDS.has(k)),
    },
    {
      id: 'subject_details',
      icon: FileText,
      titleBn: 'বিষয়বস্তুর নির্দিষ্ট বিবরণ',
      titleEn: 'Specific Item / Incident Details',
      fields: keys.filter((k) => SUBJECT_DETAIL_FIELDS.has(k)),
    },
    {
      id: 'jurisdiction',
      icon: MapPin,
      titleBn: 'স্থান, তারিখ, সময় ও অধিক্ষেত্র',
      titleEn: 'Location, Date & Authority',
      fields: keys.filter((k) => PLACE_FIELDS.has(k)),
    },
    {
      id: 'facts',
      icon: Scale,
      titleBn: 'ঘটনার বিবরণ ও প্রার্থিত প্রতিকার',
      titleEn: 'Incident Details & Relief',
      fields: keys.filter(
        (k) => !isPapersField(k) && !TYPE_FIELDS.has(k) && !PARTY_FIELDS.has(k) && !SUBJECT_DETAIL_FIELDS.has(k) && !PLACE_FIELDS.has(k)
      ),
    },
    {
      id: 'papers',
      icon: FileCheck2,
      titleBn: 'সংযুক্ত কাগজপত্র (ঐচ্ছিক)',
      titleEn: 'Attached Papers (optional)',
      fields: keys.filter(isPapersField),
    },
  ].filter((g) => g.fields.length > 0);
  const fieldGroups = rawGroups.map((g, idx) => ({
    ...g,
    titleBn: `${num(String(idx + 1))}. ${g.titleBn}`,
    titleEn: `${idx + 1}. ${g.titleEn}`,
  }));

  const warnings = draftWarnings(docType, currentValues);

  const getFieldHint = (fieldKey: string): string | null => {
    const warning = warnings.find((w) => w.field === fieldKey);
    if (warning) return t(warning.bn, warning.en);
    if (fieldKey.startsWith('papers') && !currentValues[fieldKey] && !currentValues.attachments?.trim()) {
      return t(
        'কিছু না দিলে খসড়ায় সংযুক্তি বা প্রমাণের কোনো কথা থাকবে না। যা টিক দেবেন, জমার সময় তা সঙ্গে রাখুন।',
        'If you add nothing, the draft will not mention any attachment. Bring every paper you tick when you file.'
      );
    }
    const raw = (formData[fieldKey] ?? '').trim();
    if (!raw) return null;
    if (fieldKey === 'phoneImei1' || fieldKey === 'phoneImei2') {
      const digits = toAsciiDigits(raw).replace(/\D/g, '');
      if (digits.length !== 15) {
        return t(
          'সাধারণত IMEI নম্বর ১৫ ডিজিটের হয় (*#06# বা ফোনের বক্স থেকে মিলিয়ে নিন)।',
          'Standard IMEI numbers are 15 digits (check your box or dial *#06#).'
        );
      }
    }
    if (fieldKey === 'contact') {
      const compact = toAsciiDigits(raw).replace(/[\s-]/g, '');
      if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(compact)) {
        return t(
          'বাংলাদেশের মোবাইল নম্বর সাধারণত ১১ ডিজিটের হয় (যেমন: 017XXXXXXXX)।',
          'Bangladesh mobile numbers are usually 11 digits (e.g. 017XXXXXXXX).'
        );
      }
    }
    if (fieldKey === 'nidNumber') {
      const digits = toAsciiDigits(raw).replace(/\D/g, '');
      if (![10, 13, 17].includes(digits.length)) {
        return t(
          'বাংলাদেশের এনআইডি নম্বর ১০, ১৩ বা ১৭ ডিজিটের হয়। আপনার তথ্য শুধু এই ব্রাউজারেই থাকে।',
          'Bangladesh NID numbers have 10, 13 or 17 digits. Your data stays in this browser only.'
        );
      }
    }
    if (fieldKey === 'recipient' && raw.includes('[')) {
      return t(
        'বন্ধনীর ভেতরের অংশটি (যেমন [থানার নাম]) আপনার আসল থানা, জেলা বা আদালতের নাম দিয়ে বদলে নিন।',
        'Replace the bracketed placeholder with your actual Thana, district or court name.'
      );
    }
    return null;
  };

  const getFieldPlaceholder = (fieldKey: string): string => {
    switch (fieldKey) {
      case 'date':
      case 'arrestDate':
      case 'presentDate':
      case 'dishonourDate':
        return t('যেমন: ১৫ অক্টোবর ২০২৬', 'e.g. 15 October 2026');
      case 'dateOfBirth':
        return t('যেমন: ১২ জানুয়ারি ১৯৯৮', 'e.g. 12 January 1998');
      case 'incidentTime':
        return t('যেমন: সকাল ১০:৩০ ঘটিকা', 'e.g. 10:30 AM');
      case 'phoneImei1':
      case 'phoneImei2':
        return t('যেমন: 356938035643809', 'e.g. 356938035643809');
      case 'contact':
      case 'phoneSim':
      case 'missingPhone':
        return fieldKey === 'phoneSim'
          ? t('যেমন: 017XXXXXXXX, গ্রামীণফোন', 'e.g. 017XXXXXXXX, Grameenphone')
          : t('যেমন: 017XXXXXXXX', 'e.g. 017XXXXXXXX');
      case 'nidNumber':
        return t('১০, ১৩ বা ১৭ ডিজিটের এনআইডি নম্বর (ঐচ্ছিক)', '10, 13 or 17-digit NID number (optional)');
      case 'fatherOrHusbandName':
        return t('পিতা বা স্বামীর পূর্ণ নাম লিখুন', "Father's or husband's full name");
      case 'respondentFather':
        return t('জানা থাকলে প্রতিপক্ষ / বিবাদীর পিতার নাম লিখুন', "Respondent / defendant's father's name (if known)");
      case 'productDetails':
        return t('যেমন: পণ্যের নাম, ক্যাশ মেমো / অর্ডার নং', 'e.g. Product name, cash memo / order no.');
      case 'permanentAddress':
        return t('বর্তমান ঠিকানার চেয়ে ভিন্ন হলে লিখুন', 'Fill in if different from current address');
      case 'amount':
        return docType === 'family_maintenance'
          ? t('যেমন: দেনমোহর ৩,০০,০০০ টাকা ও বকেয়া খোরপোশ ৬০,০০০ টাকা', 'e.g. Dower Tk 300,000 and past maintenance Tk 60,000')
          : t('যেমন: ৫০,০০০ টাকা', 'e.g. 50,000 BDT');
      default:
        return t('এখানে লিখুন...', 'Type here...');
    }
  };

  const focusMissingField = (fieldKey: string) => {
    setMobileTab('edit');
    window.requestAnimationFrame(() => {
      const el = document.getElementById(`field-${fieldKey}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
          el.focus({ preventScroll: true });
        }
      }
    });
  };

  /** A choice field's selected option ids; a field left untouched shows its template default (as the draft does). */
  const choiceIds = (fieldKey: string): string[] => {
    const raw = formData[fieldKey]?.trim() || [fieldSpec.get(fieldKey)?.default ?? []].flat().join(',');
    return raw.split(',').map((x) => x.trim()).filter(Boolean);
  };

  const toggleChoice = (fieldKey: string, optionId: string, multi: boolean) => {
    const current = choiceIds(fieldKey);
    const hasDefault = fieldSpec.get(fieldKey)?.default !== undefined;
    let next: string[];
    if (multi) {
      next = current.includes(optionId) ? current.filter((x) => x !== optionId) : [...current, optionId];
    } else if (current.includes(optionId)) {
      next = hasDefault ? [optionId] : [];
    } else {
      next = [optionId];
    }
    handleInputChange(fieldKey, next.join(','));
  };

  const handleCopyText = async () => {
    // Copy the clean petition body directly so it can be pasted directly into documents or email
    const text = doc.paragraphs.join('\n\n');
    let success = false;

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        success = true;
      }
    } catch {}

    // Robust fallback for older browsers, HTTP dev, or restrictive permissions
    if (!success && typeof document !== 'undefined') {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        textarea.style.top = '-9999px';
        textarea.setAttribute('readonly', '');
        document.body.appendChild(textarea);
        textarea.select();
        success = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {}
    }

    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handlePrint = () => {
    // On mobile devices, ensure preview tab is active before triggering print dialog
    if (mobileTab === 'edit') {
      setMobileTab('preview');
      setTimeout(() => {
        window.print();
      }, 150);
    } else {
      window.print();
    }
  };

  const handlePdfExport = async () => {
    setExportingPdf(true);
    setExportError(null);
    try {
      // If mobile view was on edit tab, switch to preview so the DOM element is rendered and measurable
      if (mobileTab === 'edit') {
        setMobileTab('preview');
        await new Promise((resolve) => setTimeout(resolve, 150));
      }

      if (!printRef.current) {
        throw new Error('Printable document ref not found');
      }

      await exportElementToA4Pdf(
        printRef.current,
        `MyLaws_${docType.toUpperCase()}_Draft.pdf`,
        photos.map((photo, i) => ({ ...photo, caption: evidenceCaption(i, photo) })),
        { isFinal: isComplete && reviewed && !hasBracketRecipient }
      );
    } catch (err: any) {
      console.error('PDF export failed:', err);
      setExportError(
        t(
          'পিডিএফ ডাউনলোড তৈরি করা যায়নি। ব্রাউজারের প্রিন্ট (Ctrl+P) বিকল্পটি ব্যবহার করুন।',
          'PDF generation failed. Please use your browser Print (Ctrl+P) dialog.'
        )
      );
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg-light text-primary-light transition-colors bg-parchment-grid">
      <Header />

      <main className="flex-1 py-5 sm:py-8 px-3.5 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Page Top Section */}
        <div className="no-print pb-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <h1 className="font-anek text-2xl md:text-3xl font-extrabold tracking-tight text-primary-light flex items-center gap-2">
                <Scale className="hidden sm:block h-6 w-6 text-accent-light shrink-0" />
                <span>{t('আবেদন তৈরি করুন', 'Create an Application')}</span>
              </h1>
              <p className="font-hind text-xs sm:text-sm text-secondary-light mt-0.5">
                {t(
                  'নিজের তথ্য লিখুন। থানা, আদালত বা সরকারি অফিসের জন্য আবেদনের খসড়া তৈরি হবে।',
                  'Fill in your details to get a draft for the police station, court or government office.'
                )}
              </p>
            </div>

            {/* Overall Progress Meter */}
            <div className="max-sm:pt-1 sm:self-auto min-w-[200px]">
              <div className="flex items-center justify-between text-xs font-hind mb-1">
                <span className="text-secondary-light font-medium">
                  {t('তথ্য পূরণের অগ্রগতি:', 'Progress:')}
                </span>
                <span className={`font-bold font-anek ${isComplete ? 'text-emerald-700' : 'text-accent-light'}`}>
                  {num(`${filledCount} / ${activeRequiredKeys.length} (${progressPercent}%)`)}
                </span>
              </div>
              <div className="w-full h-1.5 sm:h-2 rounded-full bg-border-light/80 overflow-hidden sm:shadow-inner">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    isComplete ? 'bg-emerald-600' : 'bg-accent-light'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Compact & Expandable Active Template Bar */}
          <div ref={templateBarRef} className="scroll-mt-20 rounded-2xl border border-border-light bg-surface-cardLight shadow-xs overflow-hidden transition-all">
            <div className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex h-10 w-10 rounded-xl bg-accent-light/10 text-accent-light items-center justify-center shrink-0 border border-accent-light/25">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        activeMetadata.category === 'court'
                          ? 'bg-purple-100 text-purple-900 border border-purple-200'
                          : activeMetadata.category === 'admin'
                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                          : activeMetadata.category === 'notice'
                          ? 'bg-amber-100 text-amber-900 border border-amber-200'
                          : 'bg-blue-100 text-blue-900 border border-blue-200'
                      }`}
                    >
                      {t(activeMetadata.categoryLabelBn, activeMetadata.categoryLabelEn)}
                    </span>
                    <span className="text-xs text-secondary-light font-hind hidden sm:inline-block">
                      • {t('এখন যেটি লিখছেন', 'Active Format')}
                    </span>
                  </div>
                  <h3 className="font-anek font-bold text-xs sm:text-sm text-primary-light mt-0.5">
                    {t(activeMetadata.titleBn, activeMetadata.titleEn)}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setTemplateListOpen((open) => !(open ?? window.matchMedia('(min-width: 640px)').matches))
                }
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-accent-light/35 bg-surface-light text-accent-light hover:bg-accent-light hover:text-white transition-all text-xs font-semibold font-anek shadow-2xs active-press shrink-0 cursor-pointer self-stretch sm:self-auto"
              >
                <Edit3 className="h-3.5 w-3.5" />
                {templateListOpen !== true && (
                  <span className={templateListOpen === null ? 'sm:hidden' : ''}>{t('অন্য আবেদন বেছে নিন', 'Change Template')}</span>
                )}
                {templateListOpen !== false && (
                  <span className={templateListOpen === null ? 'hidden sm:inline' : ''}>{t('তালিকা বন্ধ করুন', 'Close Template List')}</span>
                )}
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    templateListOpen === null ? 'sm:rotate-180' : templateListOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {/* Expandable Template Grid */}
            {templateListOpen !== false && (
              <div className={`${templateListOpen === null ? 'max-sm:hidden ' : ''}border-t border-border-light/80 p-3.5 sm:p-5 bg-surface-light/60 space-y-3.5 animate-in slide-in-from-top-2 duration-200`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-secondary-light font-cinzel">
                    {t('কোন আবেদন দরকার, বেছে নিন', 'AVAILABLE LEGAL TEMPLATES')}
                  </span>

                  {/* Category Filter Pills */}
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {[
                      { id: 'all', bn: 'সবগুলো', en: 'All' },
                      { id: 'court', bn: 'আদালত পিটিশন', en: 'Court' },
                      { id: 'admin', bn: 'ভূমি ও প্রশাসন', en: 'Land/Admin' },
                      { id: 'police', bn: 'থানা ও জিডি', en: 'Police GD' },
                      { id: 'notice', bn: 'আইনি নোটিশ', en: 'Notice' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          selectedCategory === cat.id
                            ? 'bg-accent-light text-white shadow-2xs'
                            : 'bg-surface-cardLight border border-border-light/70 text-secondary-light hover:border-accent-light/40'
                        }`}
                      >
                        {t(cat.bn, cat.en)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:max-h-72 sm:overflow-y-auto sm:pr-1">
                  {filteredCatalog.map((item) => {
                    const isActive = docType === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleTypeChange(item.id)}
                        className={`p-3 text-left rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                          isActive
                            ? 'border-accent-light bg-accent-light/10 shadow-xs ring-1 ring-accent-light/40'
                            : 'border-border-light/80 bg-surface-cardLight hover:border-accent-light/40'
                        }`}
                      >
                        <div className="space-y-1">
                          {/* The filter above already names the groups; on phones the tag on every card is only noise */}
                          <div className="hidden sm:flex items-center justify-between gap-1">
                            <span
                              className={`text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                                item.category === 'court'
                                  ? 'bg-purple-100 text-purple-900 border border-purple-200'
                                  : item.category === 'admin'
                                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                                  : item.category === 'notice'
                                  ? 'bg-amber-100 text-amber-900 border border-amber-200'
                                  : 'bg-blue-100 text-blue-900 border border-blue-200'
                              }`}
                            >
                              {t(item.categoryLabelBn, item.categoryLabelEn)}
                            </span>
                            {isActive && <Check className="h-3.5 w-3.5 text-accent-light shrink-0" />}
                          </div>
                          <h4 className="font-anek font-bold text-xs max-sm:text-base text-primary-light">
                            {t(item.titleBn, item.titleEn)}
                          </h4>
                        </div>
                        <p className="font-hind text-xs text-secondary-light line-clamp-2 leading-relaxed">
                          {t(item.shortDescBn, item.shortDescEn)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tactile Segmented Controller for Mobile: Edit vs Preview */}
        <div className="no-print flex lg:hidden mb-4 p-1 bg-surface-cardLight border border-border-light rounded-2xl shadow-xs">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-2.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-all cursor-pointer ${
              mobileTab === 'edit'
                ? 'bg-accent-light text-white shadow-xs'
                : 'text-secondary-light hover:text-primary-light'
            }`}
          >
            <Edit3 className="h-3.5 w-3.5 shrink-0" />
            <span>{t('তথ্য পূরণ', 'Edit Details')}</span>
            <span className="text-xs opacity-80">({num(`${filledCount}/${activeRequiredKeys.length}`)})</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-2.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-all cursor-pointer ${
              mobileTab === 'preview'
                ? 'bg-accent-light text-white shadow-xs'
                : 'text-secondary-light hover:text-primary-light'
            }`}
          >
            <Eye className="h-3.5 w-3.5 shrink-0" />
            <span>{t('খসড়া দেখুন', 'Preview Draft')}</span>
          </button>
        </div>

        {/* Main Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start lg:items-stretch">
          {/* Left Column: Friendly Grouped Form Editor */}
          <div className={`no-print lg:col-span-5 space-y-4 ${mobileTab === 'preview' ? 'hidden lg:block' : 'block'}`}>
            <div className="space-y-4">
              {fieldGroups.map((group) => {
                const IconComponent = group.icon;
                return (
                  <div
                    key={group.id}
                    className="p-4 sm:p-5 rounded-2xl border border-border-light bg-surface-cardLight shadow-xs space-y-3.5"
                  >
                    <div className="flex items-center gap-2 border-b border-border-light/70 pb-2.5">
                      <div className="h-6 w-6 rounded-lg bg-accent-light/10 text-accent-light flex items-center justify-center shrink-0">
                        <IconComponent className="h-3.5 w-3.5" />
                      </div>
                      <h3 className="font-anek font-bold text-xs sm:text-sm text-primary-light">
                        {t(group.titleBn, group.titleEn)}
                      </h3>
                    </div>

                    <div className="space-y-3">
                      {group.fields.map((fieldKey) => {
                        const hint = getFieldHint(fieldKey);
                        return (
                        <div key={fieldKey} className="space-y-1">
                          <label
                            htmlFor={`field-${fieldKey}`}
                            className="block text-xs font-medium text-secondary-light font-hind"
                          >
                            {fieldSpec.get(fieldKey) ? t(fieldSpec.get(fieldKey)!.bn, fieldSpec.get(fieldKey)!.en) : fieldKey}
                            {activeRequiredKeys.includes(fieldKey) && (
                              <span className="text-accent-light font-bold ml-1">*</span>
                            )}
                          </label>

                          {fieldSpec.get(fieldKey)?.kind === 'choice' || fieldSpec.get(fieldKey)?.kind === 'multichoice' ? (
                            <div
                              id={`field-${fieldKey}`}
                              role="group"
                              aria-label={t(fieldSpec.get(fieldKey)!.bn, fieldSpec.get(fieldKey)!.en)}
                              className="flex flex-wrap gap-2"
                            >
                              {fieldSpec.get(fieldKey)!.options.map((o) => {
                                const multi = fieldSpec.get(fieldKey)!.kind === 'multichoice';
                                const selected = choiceIds(fieldKey).includes(o.id);
                                return (
                                  <button
                                    key={o.id}
                                    type="button"
                                    role={multi ? 'checkbox' : 'radio'}
                                    aria-checked={selected}
                                    onClick={() => toggleChoice(fieldKey, o.id, multi)}
                                    className={`text-xs rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                                      selected
                                        ? 'border-accent-light bg-accent-light/10 text-primary-light font-semibold'
                                        : 'border-border-light bg-surface-light text-secondary-light hover:border-accent-light/50'
                                    }`}
                                  >
                                    {t(o.bn, o.en)}
                                  </button>
                                );
                              })}
                            </div>
                          ) : fieldKey === 'chronology' || fieldKey === 'assistance' || fieldSpec.get(fieldKey)?.multiline || (fieldKey === 'amount' && docType === 'family_maintenance') ? (
                            <textarea
                              id={`field-${fieldKey}`}
                              rows={fieldKey === 'chronology' ? 4 : fieldKey === 'amount' ? 2 : 3}
                              value={formData[fieldKey] ?? ''}
                              onChange={(e) => handleInputChange(fieldKey, e.target.value)}
                              placeholder={fieldKey === 'amount' ? getFieldPlaceholder(fieldKey) : t('এখানে বিস্তারিত লিখুন...', 'Type details here...')}
                              className="w-full text-xs rounded-xl border border-border-light bg-surface-light p-3 text-primary-light focus:bg-surface-cardLight focus:border-accent-light focus:ring-1 focus:ring-accent-light/30 transition-all leading-relaxed outline-none"
                            />
                          ) : (
                            <input
                              id={`field-${fieldKey}`}
                              type="text"
                              value={formData[fieldKey] ?? ''}
                              onChange={(e) => handleInputChange(fieldKey, e.target.value)}
                              placeholder={getFieldPlaceholder(fieldKey)}
                              className="w-full text-xs rounded-xl border border-border-light bg-surface-light p-2.5 text-primary-light focus:bg-surface-cardLight focus:border-accent-light focus:ring-1 focus:ring-accent-light/30 transition-all outline-none"
                            />
                          )}
                          {hint && (
                            <p className="text-[11px] leading-snug text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 font-hind flex items-start gap-1.5">
                              <AlertCircle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                              <span>{hint}</span>
                            </p>
                          )}
                        </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              <EvidencePhotos docType={docType} step={fieldGroups.length + 1} photos={photos} onChange={handlePhotosChange} busy={photosBusy} onBusyChange={setPhotosBusy} />

              {/* Factual Review Confirmation Card */}
              <div className="p-4 rounded-2xl border border-border-light bg-surface-cardLight shadow-xs">
                <label className="flex items-start gap-3 cursor-pointer text-xs text-secondary-light font-hind">
                  <input
                    type="checkbox"
                    checked={reviewed}
                    onChange={(e) => setReviewed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-accent-light shrink-0 cursor-pointer"
                  />
                  <span>
                    {t(
                      'আমি নিশ্চিত করছি যে উল্লিখিত তথ্যাবলি আমার জানা মতে সত্য এবং কোনো কাল্পনিক বা ভিত্তিহীন তথ্য এতে নেই।',
                      'I confirm that all stated facts are true and accurate to the best of my knowledge.'
                    )}
                  </span>
                </label>

                <div className="pt-3 lg:hidden">
                  <button
                    type="button"
                    onClick={() => setMobileTab('preview')}
                    className="w-full py-2.5 rounded-xl bg-accent-light text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow active-press"
                  >
                    <Eye className="h-4 w-4" />
                    <span>{t('খসড়া দেখুন', 'View A4 Draft Preview')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: A4 Court Bond Paper Preview */}
          <div className={`lg:col-span-7 space-y-4 lg:space-y-0 lg:gap-4 lg:flex-col lg:h-0 lg:min-h-[max(100%,640px)] ${mobileTab === 'edit' ? 'hidden lg:flex' : 'block lg:flex'}`}>
            {/* Action Bar (no-print) */}
            <div className="no-print flex flex-wrap items-center justify-between p-3.5 rounded-2xl border border-border-light bg-surface-cardLight gap-2.5 shadow-xs lg:shrink-0">
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full font-cinzel ${
                    reviewed && isComplete
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                      : 'bg-amber-100 text-amber-900 border border-amber-300'
                  }`}
                >
                  {reviewed && isComplete
                    ? t('যাচাই করা খসড়া', 'REVIEWED DRAFT')
                    : t('অসম্পূর্ণ খসড়া', 'INCOMPLETE DRAFT')}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border-light text-xs font-medium text-secondary-light hover:text-primary-light hover:border-accent-light/40 bg-surface-light transition-all cursor-pointer shadow-2xs active-press"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-accent-light" />}
                  <span>{copied ? t('কপি হয়েছে', 'Copied') : t('কপি', 'Copy')}</span>
                </button>

                <button
                  type="button"
                  disabled={photosBusy}
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border-light text-xs font-medium text-secondary-light hover:text-primary-light hover:border-accent-light/40 bg-surface-light transition-all cursor-pointer shadow-2xs active-press disabled:opacity-50"
                >
                  <Printer className="h-3.5 w-3.5 text-accent-light" />
                  <span>{t('প্রিন্ট', 'Print')}</span>
                </button>

                <button
                  type="button"
                  disabled={exportingPdf || photosBusy}
                  onClick={handlePdfExport}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-accent-light text-white text-xs font-semibold shadow hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer active-press"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{exportingPdf ? t('পিডিএফ হচ্ছে...', 'Generating...') : t('পিডিএফ ডাউনলোড', 'Download PDF')}</span>
                </button>
              </div>
            </div>

            {/* Missing Required Fields Chips (no-print) */}
            {doc.unresolvedPlaceholders.length > 0 && (
              <div className="no-print p-3 rounded-2xl border border-amber-200 bg-amber-50/80 text-xs space-y-2 lg:shrink-0">
                <p className="font-hind font-semibold text-amber-900">
                  {t('এখনো যে আবশ্যক তথ্যগুলো বাকি আছে (ক্লিক করে পূরণ করুন):', 'Required details still missing (click to fill):')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {doc.unresolvedPlaceholders.map((key) => {
                    const spec = fieldSpec.get(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => focusMissingField(key)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer font-hind"
                      >
                        {spec ? t(spec.bn, spec.en) : key}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bracketed Recipient Reminder (no-print) */}
            {hasBracketRecipient && (
              <div className="no-print p-3 rounded-2xl border border-amber-200 bg-amber-50/80 text-xs flex flex-wrap items-center justify-between gap-2 lg:shrink-0">
                <span className="font-hind text-amber-900 flex items-start gap-1.5">
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    {t(
                      'প্রাপকের ঘরে [ ] অংশটি আপনার প্রকৃত থানা / জেলা / আদালত / বোর্ডের নাম দিয়ে বদলে নিন।',
                      'Replace the [ ] placeholder in the recipient field with your actual Thana, district, court or board name.'
                    )}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => focusMissingField('recipient')}
                  className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 font-semibold hover:bg-amber-100 transition-colors cursor-pointer font-hind shrink-0"
                >
                  {t('প্রাপক ঠিক করুন', 'Edit recipient')}
                </button>
              </div>
            )}

            {/* Export Error Alert Banner */}
            {exportError && (
              <div className="no-print p-3.5 rounded-2xl border border-red-200 bg-red-50 text-red-800 text-xs flex items-center justify-between gap-3 shadow-xs animate-in fade-in duration-200">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                  <span className="font-hind">{exportError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setExportError(null)}
                  className="text-red-600 hover:text-red-900 text-xs font-bold px-2 py-0.5 rounded cursor-pointer"
                  aria-label={t('বন্ধ করুন', 'Dismiss error')}
                >
                  ✕
                </button>
              </div>
            )}

            {/* A4 Document Paper Sheet (Authentic Bangladesh Legal Format with Zero Watermarks) */}
            <div
              ref={printRef}
              className="printable-document bg-white text-neutral-950 p-6 sm:p-14 rounded-2xl border border-border-light shadow-xl min-h-[650px] sm:min-h-[820px] lg:min-h-0 lg:flex-1 lg:overflow-y-auto font-bangla text-[13.5px] sm:text-[14.5px] leading-[1.85] space-y-5 overflow-x-auto relative"
            >
              {/* Document Paragraphs */}
              <div className="space-y-4 relative z-10">
                {doc.paragraphs.map((p, idx) => (
                  <div key={idx} className="whitespace-pre-line leading-[1.85]">
                    {p}
                  </div>
                ))}
              </div>

              {/* Evidence pages: seen here and printed one per page. The PDF adds the photos itself (src/lib/pdf.ts). */}
              {photos.map((photo, i) => (
                <figure key={photo.id} data-html2canvas-ignore className="evidence-page border-t border-dashed border-border-light pt-5">
                  <figcaption className="font-semibold break-words">{evidenceCaption(i, photo)}</figcaption>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.url} alt={evidenceCaption(i, photo)} className="mt-3 mx-auto max-w-full h-auto" />
                </figure>
              ))}
            </div>

            {/* Legal Notice Footer Card */}
            <div className="no-print p-4 rounded-2xl border border-border-light bg-surface-cardLight text-xs text-secondary-light space-y-2 shadow-2xs lg:shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-light/60 pb-2">
                <span>
                  <strong className="text-primary-light font-medium">{t('আবেদনের ধরন:', 'Legal Format:')}</strong>{' '}
                  <span className="font-anek text-xs font-semibold text-accent-light">
                    {t(activeMetadata.titleBn, activeMetadata.titleEn)}
                  </span>
                </span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded ${isComplete ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  {isComplete ? t('সব তথ্য পূরণ হয়েছে', 'All details filled in') : t('কিছু তথ্য বাকি', 'Details pending')}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-secondary-light/90 font-hind">
                <strong className="text-primary-light font-medium">{t('নির্দেশিকা:', 'Notice:')}</strong>{' '}
                {t(
                  'এটি একটি খসড়া। থানা, আদালত বা ভূমি অফিসে জমা দেওয়ার আগে নাম, ঠিকানা ও কোর্ট ফি নিজে বা আইনজীবীকে দিয়ে মিলিয়ে নিন।',
                  'This draft template is prepared by MyLaws for formal filing. Verify party details, jurisdiction, and court fees with a lawyer prior to submission.'
                )}
              </p>
              {docType === 'gd' && (
                <p className="text-xs leading-relaxed text-blue-900 bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 font-hind">
                  {t(
                    'বাংলাদেশ পুলিশের অনলাইন জিডি (gd.police.gov.bd বা Online GD অ্যাপ) সম্পূর্ণ বিনামূল্যে করা যায়। এখানে তৈরি করা তথ্যগুলো থানায় লিখিত আবেদন ও অনলাইন জিডি — উভয় ক্ষেত্রেই ব্যবহার করতে পারবেন।',
                    'Bangladesh Police Online GD (gd.police.gov.bd or the Online GD app) is completely free. You can use the details prepared here for both a written Thana submission and an Online GD.'
                  )}
                </p>
              )}
              {docType === 'land_mutation' && (
                <p className="text-xs leading-relaxed text-blue-900 bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 font-hind">
                  {t(
                    'বাংলাদেশে উত্তরাধিকার নামজারির আবেদন এখন অনলাইনে ই-নামজারি পোর্টালে (mutation.land.gov.bd) দাখিল করতে হয়। এই খসড়াটি প্রস্তুতি ও প্রয়োজনীয় তথ্য মিলিয়ে নেওয়ার জন্য ব্যবহার করতে পারবেন।',
                    'In Bangladesh, inheritance mutation applications are now submitted online via the e-Mutation portal (mutation.land.gov.bd). Use this draft to prepare and verify your details.'
                  )}
                </p>
              )}
              {docType === 'affidavit_name_correction' && (
                <p className="text-xs leading-relaxed text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 font-hind">
                  {t(
                    'হলফনামা সাধারণ কাগজে কার্যকর হয় না; এটি প্রযোজ্য নন-জুডিশিয়াল স্ট্যাম্প পেপারে টাইপ/প্রিন্ট করে নোটারি পাবলিক বা প্রথম শ্রেণির ম্যাজিস্ট্রেটের সামনে সম্পাদন করতে হয়।',
                    'An affidavit must be typed/printed on applicable non-judicial stamp paper and notarised or affirmed before a Notary Public or First Class Magistrate.'
                  )}
                </p>
              )}
            </div>

            {/* Sticky Mobile Action Bar in Preview Tab */}
            <div className="no-print lg:hidden fixed bottom-14 left-0 right-0 z-30 p-2.5 bg-surface-cardLight/95 backdrop-blur-md border-t border-border-light flex items-center justify-around gap-2 shadow-lg">
              <button
                type="button"
                onClick={handleCopyText}
                className="flex-1 py-2 px-2 rounded-xl border border-border-light text-xs font-semibold flex items-center justify-center gap-1 active-press bg-surface-light text-secondary-light cursor-pointer shadow-2xs"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-accent-light" />}
                <span>{copied ? t('কপি হয়েছে', 'Copied') : t('কপি', 'Copy')}</span>
              </button>
              <button
                type="button"
                disabled={photosBusy}
                onClick={handlePrint}
                className="py-2 px-3 rounded-xl border border-border-light text-xs font-semibold flex items-center justify-center gap-1 active-press bg-surface-light text-secondary-light cursor-pointer shadow-2xs disabled:opacity-50"
              >
                <Printer className="h-3.5 w-3.5 text-accent-light" />
                <span>{t('প্রিন্ট', 'Print')}</span>
              </button>
              <button
                type="button"
                disabled={exportingPdf || photosBusy}
                onClick={handlePdfExport}
                className="flex-1 py-2 px-3 rounded-xl bg-accent-light text-white text-xs font-semibold flex items-center justify-center gap-1 shadow-sm active-press disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{exportingPdf ? t('তৈরি হচ্ছে...', '...') : t('পিডিএফ', 'PDF')}</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
