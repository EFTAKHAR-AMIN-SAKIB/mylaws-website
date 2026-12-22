import '../../domain/models/answer_response.dart';
import '../../domain/models/draft_document.dart';

/// Picks the one draft that fits the citizen's situation, or none (2026-12-08).
///
/// The old card logic matched substrings anywhere in the generated answer and fell back to a police GD:
/// English "check" ("check your documents") offered a cheque-bounce notice, any mention of "nid" made a
/// GD acceptable, and a stale template's draft offer was trusted as is. Here:
/// - the citizen's own question counts most, then the identified issue, then the answer and its steps;
/// - English cues match whole words, and the "correction" drafts need both a document word and a
///   correction word;
/// - a type needs evidence from the question or the issue, not only from the answer text;
/// - there is no default: no evidence, no draft;
/// - the server's suggestion is only a tie-breaker and must pass the same check.
class DraftContext {
  DraftContext._();

  static const _questionWeight = 3;
  static const _issueWeight = 2;
  static const _answerWeight = 1;

  /// Minimum score: one question hit, or an issue hit plus an answer hit.
  static const _threshold = 3;

  static final _distress = _re(
      r'ঝগড়া|মনের অবস্থা|ভয় লাগছে|কান্না পাওয়া|একা লাগছে|\b(abbu|ammu|jogra)\b');

  // Applying for a new licence or passport is done at the official portal; no draft. Losing one is a GD.
  static final _portalOnly = _re(
      r'(ড্রাইভিং|লাইসেন্স|পাসপোর্ট|বিআরটিএ|\bdriving\b|\blicen[cs]e\b|\bpassport\b|\bbrta\b)');
  static final _lostOrStolen = _re(r'হারিয়ে|হারানো|হারিয়েছ|চুরি|ছিনতাই|\b(lost|stolen|theft|snatch\w*)\b');

  static final _land = _re(r'নামজারি|মিউটেশন|খতিয়ান|জমি|জমাভাগ|\b(mutation|namjari|khatian|land|jomi)\b');

  static final _correction = _re(
      r'ভুল|বানান|সংশোধন|শুদ্ধ|পরিবর্তন|মিল নেই|মিলছে না|একই ব্যক্তি|এক ও অভিন্ন|\b(wrong|mistake\w*|misspel\w*|correct\w*|error|mismatch\w*|same\s+person|change)\b');
  static final _affidavitFormat = _re(
      r'(?:হলফনামা|এফিডেভিট|\baffidavit\b)[\s\S]*(?:ফরম্যাট|নমুনা|খসড়া|লিখব|তৈরি|\b(?:format|sample|template|draft|write|prepare)\b)|(?:ফরম্যাট|নমুনা|খসড়া|লিখব|তৈরি|\b(?:format|sample|template|draft|write|prepare)\b)[\s\S]*(?:হলফনামা|এফিডেভিট|\baffidavit\b)');

  /// One cue list per type. Every pattern is tested on lower-cased text.
  static final Map<DocumentType, List<RegExp>> _cues = {
    DocumentType.cheque_dishonour: [
      _re(r'চেক\s*(ডিজঅনার|বাউন্স|ফেরত|প্রত্যাখ্যা)|চেকের\s*টাকা|চেক\s*দিয়ে(ছে|ছিল)|ডিজঅনার'),
      _re(r'\b(cheque|dishono[u]?r\w*|bounced?\s+check)\b'),
    ],
    DocumentType.bail_petition: [
      _re(r'জামিন|গ্রেপ্তার|গ্রেফতার|হাজতে|রিমান্ড|কারাগারে|পুলিশ ধরে'),
      _re(r'\b(bail|arrested|remand|in custody|jail)\b'),
    ],
    DocumentType.possession_recovery: [
      _re(r'বেদখল|দখল\s*(করে|নিয়ে|নিয়েছে|উদ্ধার|ছাড়ছে না)|জোর করে\s*(জমি|বাড়ি)|জমি দখল'),
      _re(r'\b(dispossess\w*|land\s+grab\w*|grabbed\s+(my\s+)?land|occupied\s+my\s+land)\b'),
    ],
    // Wave 2.2: a succession certificate (Succession Act 1925 Part X) for a deceased person's bank money,
    // savings certificates or shares. A land question stays with land_mutation (see _hits).
    DocumentType.succession_certificate_petition: [
      _re(r'সাকসেশন'),
      _re(r'\b(succession\s*(certificate|cert|sertificate|sonod|shonod|sanad)s?|sak+s?h?es+i?on)\b'),
      _re(r'(ব্যাংকের\s*টাকা|ব্যাংক\s*হিসাব|সঞ্চয়পত্র|শেয়ার|এফডিআর|ডিপিএস)[\s\S]*(মারা\s*(গেছ|গেল|যান)|মৃত|মরহুম)|(মারা\s*(গেছ|গেল|যান)|মৃত|মরহুম)[\s\S]*(ব্যাংকের\s*টাকা|ব্যাংক\s*হিসাব|সঞ্চয়পত্র|শেয়ার|এফডিআর|ডিপিএস)'),
    ],
    DocumentType.land_mutation: [
      _re(r'নামজারি|মিউটেশন|জমাভাগ|খারিজ'),
      _re(r'\b(mutation|namjari|kharij)\b'),
    ],
    DocumentType.land_crime_complaint: [
      _re(r'মাটি\s*কাট|টপসয়েল|ড্রেজার|বালু\s*উত্তোলন|ভূমি\s*অপরাধ'),
      _re(r'\b(topsoil|dredg\w*|sand\s+lifting)\b'),
    ],
    DocumentType.dncrp: [
      _re(r'ভোক্তা|মেয়াদোত্তীর্ণ|মেয়াদ\s*শেষ|ভেজাল|ওজনে\s*কম|বেশি\s*দাম|এমআরপি|পণ্য|ডেলিভারি|রিফান্ড'),
      _re(r'\b(consumer|expired|overcharg\w*|adulterat\w*|refund|deliver\w*|product|mrp|short\s+weight)\b'),
    ],
    DocumentType.dife: [
      _re(r'বেতন|মজুরি|ওভারটাইম|ছাঁটাই|বরখাস্ত|চাকরি\s*থেকে|শ্রমিক|কারখানা|সার্ভিস বেনিফিট'),
      _re(r'\b(salary|wages?|overtime|employer|fired|terminated|dismissed|factory|gratuity)\b'),
    ],
    DocumentType.domestic_violence: [
      _re(r'যৌতুক|মারধর|নির্যাতন|স্বামী\s*মার|শ্বশুরবাড়ি|গায়ে হাত'),
      _re(r'\b(dowry|domestic\s+violence|husband\s+(beats|hits|hit|beat)|abus\w*)\b'),
    ],
    DocumentType.family_maintenance: [
      _re(r'দেনমোহর|মোহরানা|ভরণপোষণ|খোরপোশ'),
      _re(r'\b(dower|mahr|maintenance|denmohor)\b'),
    ],
    DocumentType.gd: [
      _lostOrStolen,
      _re(r'নিখোঁজ|হুমকি|জিডি|সাধারণ ডায়েরি|\b(missing|threat\w*|general\s+diary|gd)\b'),
    ],
  };

  /// The document each correction draft is about. A hit needs this and a correction word.
  static final Map<DocumentType, RegExp> _correctionSubjects = {
    DocumentType.board_certificate_correction: _re(
        r'এসএসসি|এইচএসসি|জেএসসি|জেডিসি|দাখিল\s*(?:পরীক্ষা|সনদ|সার্টিফিকেট|মার্কশিট|বোর্ড|ও\s*আলিম)|আলিম\s*(?:পরীক্ষা|সনদ|সার্টিফিকেট|মার্কশিট|বোর্ড)|শিক্ষা\s*বোর্ড|বোর্ড\s*(?:সনদ|সার্টিফিকেট)|মার্কশিট|রেজিস্ট্রেশন\s*কার্ড|অ্যাডমিট\s*কার্ড|এডমিট\s*কার্ড|পরীক্ষার\s*সনদ|\b(ssc|hsc|jsc|jdc|dakhil|alim|bise|education\s+board|board\s+certificate|mark\s*sheet|admit\s+card|exam\w*\s+certificate|academic\s+certificate)\b'),
    DocumentType.birth_registration_correction: _re(
        r'জন্ম\s*নিবন্ধন|জন্মনিবন্ধন|জন্ম\s*সনদ|জন্ম\s*সার্টিফিকেট|বার্থ\s*সার্টিফিকেট|\b(birth\s+(certificate|registration)|bdris|jonmo\s*nibondhon)\b'),
    DocumentType.nid_correction_statement: _re(
        r'এনআইডি|জাতীয়\s*পরিচয়\s*পত্র|জাতীয়\s*পরিচয়পত্র|ভোটার\s*আইডি|\b(nid|national\s+id\w*|voter\s+id)\b'),
    DocumentType.affidavit_name_correction: _re(r'হলফনামা|এফিডেভিট|নোটারি|\b(affidavit|notary)\b'),
  };

  /// Priority when two types score the same (the more specific first).
  static const _priority = [
    DocumentType.board_certificate_correction,
    DocumentType.birth_registration_correction,
    DocumentType.nid_correction_statement,
    DocumentType.affidavit_name_correction,
    DocumentType.succession_certificate_petition,
    DocumentType.cheque_dishonour,
    DocumentType.bail_petition,
    DocumentType.domestic_violence,
    DocumentType.family_maintenance,
    DocumentType.land_crime_complaint,
    DocumentType.land_mutation,
    DocumentType.possession_recovery,
    DocumentType.dife,
    DocumentType.dncrp,
    DocumentType.gd,
  ];

  static RegExp _re(String pattern) => RegExp(_nfc(pattern));

  static String _norm(String s) => _nfc(s.toLowerCase());

  static String _nfc(String s) => s
      .replaceAll('য়', 'য়')
      .replaceAll('ড়', 'ড়')
      .replaceAll('ঢ়', 'ঢ়');

  static int _hits(DocumentType type, String text) {
    if (text.isEmpty) return 0;
    final subject = _correctionSubjects[type];
    if (subject != null) {
      if (!subject.hasMatch(text) || !_correction.hasMatch(text)) return 0;
      // "Lost my NID" or "lost my SSC certificate" is a GD/duplicate, not a correction.
      if ((type == DocumentType.nid_correction_statement || type == DocumentType.board_certificate_correction) &&
          _lostOrStolen.hasMatch(text)) {
        return 0;
      }
      return 1;
    }
    final cues = _cues[type]!;
    // A succession certificate is not for land: a land word sends the question to land_mutation.
    if (type == DocumentType.succession_certificate_petition && _land.hasMatch(text)) return 0;
    return cues.any((c) => c.hasMatch(text)) ? 1 : 0;
  }

  /// The draft that fits, or null.
  ///
  /// [question] is the citizen's latest message (null when unknown: then the issue must carry it).
  /// [serverType] is the server's suggestion (draftOffer or allowedDraftOptions), used to break ties.
  static DocumentType? resolve({
    String? question,
    String issue = '',
    String answerText = '',
    List<String> steps = const [],
    String? serverType,
  }) {
    final q = _norm(question ?? '');
    final i = _norm(issue);
    final a = _norm('$answerText ${steps.join(' ')}');
    final own = '$q $i';

    if (_distress.hasMatch(own)) return null;

    // An explicit request for a name-correction affidavit format takes precedence over other correction types.
    if (_affidavitFormat.hasMatch(q) && _correction.hasMatch(q)) {
      return DocumentType.affidavit_name_correction;
    }

    final suggested = (serverType == null || serverType.trim().isEmpty) ? null : DocumentType.fromString(serverType);

    DocumentType? best;
    var bestScore = 0;
    for (final type in _priority) {
      final fromCitizen = _hits(type, q) * _questionWeight + _hits(type, i) * _issueWeight;
      if (fromCitizen == 0) continue; // the answer text alone never picks a draft
      var score = fromCitizen + _hits(type, a) * _answerWeight;
      if (type == suggested) score += 1;
      if (score > bestScore) {
        best = type;
        bestScore = score;
      }
    }
    if (best == null || bestScore < _threshold) return null;

    // A new licence or passport is applied for at the portal: only "lost" makes it a GD.
    if (_portalOnly.hasMatch(own) && !(best == DocumentType.gd && _lostOrStolen.hasMatch(own))) {
      return null;
    }
    return best;
  }

  /// Convenience for an [AnswerResponse].
  static DocumentType? forAnswer(AnswerResponse r, {String? question}) {
    final offer = r.draftOffer?.documentType;
    final allowed = r.allowedDraftOptions.isNotEmpty ? r.allowedDraftOptions.first : null;
    return resolve(
      question: question,
      issue: '${r.problemSummary?.identifiedIssue ?? ''} ${r.problemSummary?.understanding ?? ''}',
      answerText: '${r.plainLanguageExplanation?.meaning ?? ''} ${r.explanation.map((e) => e.text).join(' ')}',
      steps: [for (final c in r.checklist) c.text],
      serverType: (offer != null && offer.trim().isNotEmpty) ? offer : allowed,
    );
  }

  /// The step that is the filing action for [type], so the draft button sits on that step only.
  static bool stepFiles(DocumentType type, String stepText) {
    final t = _norm(stepText);
    final files = _re(
        r'আবেদন|দরখাস্ত|অভিযোগ|নোটিশ|আরজি|দায়ের|দাখিল|জমা দিন|সম্পাদন|হলফনামা|এফিডেভিট|জিডি\s*(বা|ও|করুন)|এজাহার|\b(apply|application|complain\w*|file|lodge|submit|notice|petition|affidavit|notarize|gd|fir)\b');
    if (!files.hasMatch(t)) return false;
    final subject = _correctionSubjects[type];
    if (subject != null) {
      return subject.hasMatch(t) ||
          _re(r'বোর্ড|নিবন্ধক|নির্বাচন|নোটারি|ম্যাজিস্ট্রেট|\b(board|registrar|election|notary|magistrate)\b')
              .hasMatch(t);
    }
    return (_cues[type] ?? const <RegExp>[]).any((c) => c.hasMatch(t)) ||
        switch (type) {
          DocumentType.gd => _re(r'থানা|\bpolice\b').hasMatch(t),
          DocumentType.dife => _re(r'ডিআইএফই|কলকারখানা|শ্রম|\bdife\b').hasMatch(t),
          DocumentType.dncrp => _re(r'ভোক্তা অধিকার|ডিএনসিআরপি|\bdncrp\b').hasMatch(t),
          DocumentType.family_maintenance || DocumentType.domestic_violence =>
            _re(r'আদালত|\bcourt\b').hasMatch(t),
          DocumentType.possession_recovery || DocumentType.bail_petition =>
            _re(r'আদালত|আরজি|\bcourt\b').hasMatch(t),
          DocumentType.cheque_dishonour => _re(r'নোটিশ|\bnotice\b').hasMatch(t),
          DocumentType.land_mutation || DocumentType.land_crime_complaint =>
            _re(r'ভূমি অফিস|এসি ল্যান্ড|সহকারী কমিশনার|ইউএনও|\b(land office|ac land|uno)\b').hasMatch(t),
          _ => false,
        };
  }
}
