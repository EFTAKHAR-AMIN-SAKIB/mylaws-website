import 'dart:convert';


import '../../logging/app_logger.dart';
import '../law_pack/law_pack_files.dart';
import '../../../domain/models/guided_prompt.dart';
import 'offline_bank_matcher.dart';

/// One verified answer from the bank, in one language.
class BankAnswer {
  final String understanding;
  final String answer;
  final List<String> checklist;
  final List<String> sourceIds;

  /// online_meta (the online model, every validator) or online_guided_fallback (the rule-based workflow).
  final String origin;
  final bool handChecked;

  const BankAnswer({
    required this.understanding,
    required this.answer,
    required this.checklist,
    required this.sourceIds,
    required this.origin,
    required this.handChecked,
  });

  factory BankAnswer.fromJson(Map<String, dynamic> j) => BankAnswer(
        understanding: j['understanding'] as String? ?? '',
        answer: j['answer'] as String? ?? '',
        checklist: ((j['checklist'] as List?) ?? const []).cast<String>(),
        sourceIds: ((j['sourceIds'] as List?) ?? const []).cast<String>(),
        origin: j['origin'] as String? ?? '',
        handChecked: j['handChecked'] == true,
      );
}

/// A bank answer chosen for a question.
class BankHit {
  final String intentId;
  final String category;
  final String? flow;

  /// Set when this is the answer to a follow-up inside a guided flow (papers, police_refuse, ...).
  final String? followUpType;
  final BankAnswer answer;
  final BankMatch match;

  /// The matched problem in the answer's language (the intent's canonical question), shown as the heading.
  final String title;

  /// Draft templates offered with this answer (dife, gd, dncrp, ...).
  final List<String> drafts;

  /// Set when a follow-up inside a flow was recognised (e.g. 'cost') but the bank has no verified answer for it:
  /// the flow's main answer is returned instead, and the app says that this follow-up has no offline answer.
  final String? unansweredFollowUp;

  const BankHit({
    required this.title,
    this.drafts = const [],
    this.unansweredFollowUp,
    required this.intentId,
    required this.category,
    required this.flow,
    required this.followUpType,
    required this.answer,
    required this.match,
  });

  bool get isFollowUp => followUpType != null;
}

class _Intent {
  final String id;
  final String category;
  final String? flow;
  final Map<String, BankAnswer> answers; // bn, en
  final Map<String, String> titles; // bn, en
  final List<String> drafts;
  _Intent(this.id, this.category, this.flow, this.answers, this.titles, this.drafts);
}

/// The offline answer bank (assets/offline_bank/bank.json): verified answers written by the online pipeline,
/// rechecked against the corpus, bundled with the app at one corpus version. A bank built for another corpus
/// version than the app's law pack is not used at all (web and app stay on one corpus version).
class OfflineBank {
  final String corpusVersion;
  final String corpusHash;
  final Map<String, _Intent> _intents;
  final Map<String, Map<String, BankAnswer>> _followUps; // "flow:type" -> lang -> answer
  final OfflineBankMatcher _matcher;
  final OfflineBankMatcher _followUpMatcher;
  Map<String, dynamic> _flows = const {};
  final Map<String, Map<String, String>> _followUpCanonical = {}; // type -> lang -> question

  OfflineBank._(
      this.corpusVersion, this.corpusHash, this._intents, this._followUps, this._matcher, this._followUpMatcher);

  /// The loaded bank, or null when it is missing or built for another corpus version (settable in tests).
  static OfflineBank? instance;

  factory OfflineBank.fromJson(Map<String, dynamic> bank, Map<String, dynamic> concepts,
      {Map<String, dynamic> flows = const {}}) {
    final intents = <String, _Intent>{};
    final phrases = <BankPhrase>[];
    for (final i in (bank['intents'] as List).cast<Map<String, dynamic>>()) {
      final answers = <String, BankAnswer>{};
      (i['answers'] as Map? ?? const {}).forEach((lang, a) {
        answers[lang as String] = BankAnswer.fromJson((a as Map).cast<String, dynamic>());
      });
      final titles = ((i['titles'] as Map?) ?? const {}).map((k, v) => MapEntry(k as String, v as String));
      final intent = _Intent(i['id'] as String, i['category'] as String, i['flow'] as String?, answers, titles,
          ((i['drafts'] as List?) ?? const []).cast<String>());
      intents[intent.id] = intent;
      for (final p in (i['phrases'] as List).cast<String>()) {
        phrases.add(BankPhrase(intent.id, intent.category, p));
      }
    }
    final fu = (bank['followUps'] as Map?)?.cast<String, dynamic>() ?? const {};
    final fuPhrases = <BankPhrase>[];
    final fuCanonical = <String, Map<String, String>>{};
    for (final t in ((fu['types'] as List?) ?? const []).cast<Map<String, dynamic>>()) {
      final ps = (t['phrases'] as List).cast<String>();
      for (final p in ps) {
        fuPhrases.add(BankPhrase(t['id'] as String, 'followup', p));
      }
      // The builder writes the canonical Bangla and English questions first.
      if (ps.length >= 2) fuCanonical[t['id'] as String] = {'bn': ps[0], 'en': ps[1]};
    }
    final fuAnswers = <String, Map<String, BankAnswer>>{};
    ((fu['answers'] as Map?) ?? const {}).forEach((key, byLang) {
      final m = <String, BankAnswer>{};
      (byLang as Map).forEach((lang, a) => m[lang as String] = BankAnswer.fromJson((a as Map).cast<String, dynamic>()));
      fuAnswers[key as String] = m;
    });
    final b = OfflineBank._(
      bank['corpusVersion'] as String? ?? '',
      bank['corpusHash'] as String? ?? '',
      intents,
      fuAnswers,
      OfflineBankMatcher(concepts: concepts, phrases: phrases),
      OfflineBankMatcher(concepts: concepts, phrases: fuPhrases, requireProblemConcept: false),
    );
    b._flows = flows;
    b._followUpCanonical.addAll(fuCanonical);
    return b;
  }

  /// Loads the bank of the law pack in use (LawPackFiles: a downloaded pack or the bundled assets); keeps
  /// none if it is missing, unreadable or built for another corpus version.
  static Future<OfflineBank?> load({required String expectedCorpusVersion}) async {
    try {
      final files = LawPackFiles.instance;
      final bank = jsonDecode(await files.loadString('assets/offline_bank/bank.json')) as Map<String, dynamic>;
      final concepts =
          jsonDecode(await files.loadString('assets/offline_bank/concepts.json')) as Map<String, dynamic>;
      final flows = jsonDecode(await files.loadString('assets/offline_bank/flows.json')) as Map<String, dynamic>;
      final b = OfflineBank.fromJson(bank, concepts, flows: flows);
      if (expectedCorpusVersion.isEmpty || b.corpusVersion != expectedCorpusVersion) {
        AppLogger.w('Offline bank not used: built for corpus ${b.corpusVersion}, law pack is $expectedCorpusVersion');
        instance = null;
        return null;
      }
      AppLogger.i('Offline bank loaded: ${b._intents.length} intents, corpus ${b.corpusVersion}');
      instance = b;
      return b;
    } catch (e) {
      AppLogger.w('Offline bank not loaded: $e');
      instance = null;
      return null;
    }
  }

  int get intentCount => _intents.length;

  /// The guided-flow prompt under [hit]'s answer: the flow's clarifying question (only on the flow's main
  /// answer) and the follow-ups the bank can answer offline in this language (minus the one just answered).
  GuidedPrompt? guidedFor(BankHit hit, {required bool isBangla}) {
    final flow = hit.flow;
    if (flow == null) return null;
    final lang = isBangla ? 'bn' : 'en';
    final def = ((_flows['flows'] as Map?)?[flow] as Map?)?.cast<String, dynamic>();
    final options = <QuickReply>[];
    String? question;
    if (def != null && !hit.isFollowUp && _intents[hit.intentId]?.flow == flow) {
      question = (def['ask'] as Map?)?[lang] as String?;
      for (final o in ((def['options'] as List?) ?? const []).cast<Map<String, dynamic>>()) {
        final label = (o['label'] as Map?)?[lang] as String?;
        if (label == null) continue;
        if (o['intent'] != null) {
          // Only a reply the bank can answer offline in this language is offered.
          final target = _intents[o['intent']];
          final title = target?.answers[lang] == null ? null : target?.titles[lang];
          if (title != null) options.add(QuickReply(label: label, send: title));
        } else if (o['note'] != null) {
          final note = (((_flows['notesText'] as Map?)?[o['note']]) as Map?)?[lang] as String?;
          if (note != null) options.add(QuickReply(label: label, note: note));
        } else if (o['emergency'] == true) {
          options.add(QuickReply(label: label, emergency: true));
        } else {
          options.add(QuickReply(label: label)); // keep: the answer shown is the right one
        }
      }
    }
    final followUps = <QuickReply>[];
    final labels = (_flows['followUpLabels'] as Map?) ?? const {};
    for (final type in ((_flows['followUps'] as List?) ?? const []).cast<String>()) {
      if (type == hit.followUpType) continue;
      if (_followUps['$flow:$type']?[lang] == null) continue; // only what the bank can answer offline
      final label = (labels[type] as Map?)?[lang] as String?;
      final send = _followUpCanonical[type]?[lang];
      if (label != null && send != null) followUps.add(QuickReply(label: label, send: send));
    }
    final g =
        GuidedPrompt(flow: flow, question: options.isEmpty ? null : question, options: options, followUps: followUps);
    return g.isEmpty ? null : g;
  }

  /// The matched problem for [question], or null when the matched intent's stored answer would not fit it.
  ///
  /// The matcher finds the nearest problem, but a stored answer also states facts ("your husband beats you for
  /// dowry", "you paid online and nothing came"). Where the question does not say that, another intent's answer
  /// is used if one fits, otherwise none, and the rule-based guide answers.
  BankMatch? _fittingMatch(String question) {
    final m = _matcher.match(question);
    if (m == null || !m.accepted) return m;
    final about = _mustSay[m.intentId];
    if (about != null && !about.hasMatch(_fold(question))) return null;
    final f = _matcher.features(question);
    bool has(String c) => f.contains('c:$c');
    BankMatch? use(String id) {
      final i = _intents[id];
      // Under the "close match" score: the stored opening line describes someone else's case.
      return i == null ? null : BankMatch(i.id, i.category, _matcher.threshold, m.runnerUpScore, true);
    }

    switch (m.intentId) {
      case 'dowry_violence':
        if (!has('dowry')) return has('beat') ? use('domestic_protection') : null;
        return has('beat') || has('assault') || has('torture') || has('terminate') || has('threat') || has('in_laws') && _violence.hasMatch(question)
            ? m
            : null;
      case 'online_not_delivered':
        if (!has('online') && !has('not_delivered') && !has('consumer')) return null;
        return _receivedDamaged.hasMatch(question) ? use('wrong_product_online') : m;
      case 'partition_suit':
        // "How much do the sisters get?" asks for the shares, not how to divide the land.
        return _asksHowMuchShare.hasMatch(question) ? use(has('hindu') ? 'hindu_inheritance' : 'inheritance_share') : m;
      case 'mutation':
        return !has('mutation') && _asksShare.hasMatch(question) ? null : m;
      case 'rent_advance_receipt':
        return has('refund') ? null : m; // the stored answer is about how much advance may be taken
      case 'epassport':
      case 'forged_deed':
        return has('lost') ? null : m;
      case 'death_threat':
        return _instalments.hasMatch(question) ? null : m; // a lender's pressure is not a threat to kill
      case 'assault_beaten':
        return _notNeighbour.hasMatch(question) ? null : m; // the stored answer says a neighbour did it
      case 'short_weight':
        return _cheatedOnWeight.hasMatch(question) ? m : null;
      case 'workplace_harassment':
        return _handsRaised.hasMatch(question) ? null : m; // hitting, not sexual harassment
      case 'child_marriage':
        return _otherMinorAge.hasMatch(question) ? null : m; // the stored answer speaks of a 14-year-old
      default:
        return m;
    }
  }

  /// Words without which a question is not about that problem at all. These answers are the usual false matches:
  /// a lost memory is not a request for government information, a borrowed laptop is not a theft.
  static final Map<String, RegExp> _mustSay = {
    'wages_unpaid': RegExp(_fold(r'বেতন|মজুরি|মাইনে|পারিশ্রমিক|beton|betan|salary|mojuri|maine|wage|\bpay|paid')),
    'sick_leave': RegExp(_fold(r'অসুস্থ|অসুখ|জ্বর|ডাক্তার|মেডিকেল|\bsick|\bill\b|osust|oshust|osukh|oshukh|\bjor\b|medical|doctor|daktar')),
    'loan_not_returned': RegExp(_fold(r'ধার|পাওনা|লোন|ঋণ|হাওলাত|dhar|paona|pawna|haolat|\blent|lend|borrow|loan|owe')),
    'theft_gd': RegExp(_fold(r'চুরি|চোর|ছিনতাই|ডাকাত|পকেটমার|তালা ভে|নিয়ে (গেছে|গেল|পালি)|churi|chori|curi|\bchor|chintai|dakat|stole|theft|thie|snatch|\brob|broke in|burgl|niye? ge')),
    'lost_phone_nid_gd': RegExp(_fold(r'হারি|হারা|জিডি|hari|hara|\bgd\b|general diary|\blost|losing|misplac|missing')),
    'rti_request': RegExp(_fold(r'তথ্য|সরকারি|সরকারী|অফিস|পরিষদ|tottho|totho|\brti|information|sorkari|sarkari|government|office|parishad')),
    'parents_maintenance': RegExp(_fold(r'বাবা|মা |মাকে|মায়ের|পিতা|মাতা|বৃদ্ধ|বুড়|baba|\bma\b|pita|bura|briddho|parent|father|mother|\bold\b|elder')),
    'rent_eviction': RegExp(_fold(r'উঠ|উচ্ছেদ|ছাড়|ছেড়ে|বের কর|বাড়ি(য়েছে|য়ে|তে)|ভাড়া (বাড়|নি)|uth|uched|char|ber kor|bar(ai|iye)|evict|vacate|leave|move out|throw|kick|increas|rais|notice|নোটিশ|নামি')),
    'rent_advance_receipt': RegExp(_fold(r'ভাড়া|অগ্রিম|অ্যাডভান্স|এডভান্স|রসিদ|রশিদ|জামানত|bhara|vara|advance|roshid|rosid|\brent|receipt|deposit|upfront')),
    'land_grabbing': RegExp(_fold(r'জমি|জায়গা|প্লট|ভূমি|ভিটা|দখল|jomi|jomin|jaiga|jayga|\bland|plot|dokhol|property')),
    'boundary_dispute': RegExp(_fold(r'সীমানা|মাপ|আইল|রাস্তা|পথ|দেয়াল|দেওয়াল|খুঁটি|বেড়া|shimana|simana|\bmap|rasta|boundar|path|wall|pillar|measur|fence')),
    'eve_teasing': RegExp(_fold(r'উত্যক্ত|উত্ত্যক্ত|টিজ|পিছু|বাজে|মেয়ে|uttokto|tease|teasing|harass|follow|comment|pichu|shout|stalk|meye|girl')),
    'final_dues_after_resign': RegExp(_fold(r'পাওনা|বেতন|টাকা|গ্র্যাচু|gratuity|paona|pawna|beton|taka|\bpaid|payment|settle|dues|\bpay')),
    'fake_profile': RegExp(_fold(r'আইডি|ফেক|ভুয়া|ফেসবুক|অ্যাকাউন্ট|একাউন্ট|মানহানি|প্রোফাইল|fake id|facebook|profile|account|defam|manhani|\bid\b|\bfb\b')),
    'birth_registration': RegExp(_fold(r'জন্ম ?(নিবন্ধন|সনদ|সার্টি)|নিবন্ধন|nibondhon|nibandhan|birth (cert|reg)|regist|certificate|bdris|sonod|shonod')),
    'ngo_loan_pressure': RegExp(_fold(r'কিস্তি|এনজিও|ঋণ|লোন|kisti|\bngo|loan|lender|instal')),
    'maintenance_wife': RegExp(_fold(r'স্বামী|স্বামীর|ভরণ|খোরপোশ|swami|shami|sami|husband|maintenance|bhoron|voron|khorpos|khoroch|(স্বামী|বউ).*খরচ')),
    'child_custody': RegExp(_fold(r'সন্তান|বাচ্চা|ছেলে|মেয়ে|হেফাজত|shontan|sontan|bacch|chele|meye|child|custody|son|daughter|kids|guardian|অভিভাবক')),
    'talaq_process': RegExp(_fold(r'তালাক|ডিভোর্স|বিচ্ছেদ|talak|talaq|divorce|separat')),
    'dower_unpaid': RegExp(_fold(r'মোহর|কাবিন|mohor|mohr|mahr|dower|kabin')),
    'second_marriage': RegExp(_fold(r'বিয়ে|বিবাহ|সতিন|বউ|স্ত্রী|biye|marri|marry|wife')),
    'cheque_bounce': RegExp(_fold(r'চেক|chek|cheque|check|bounce|dishono')),
    'bail': RegExp(_fold(r'জামিন|jamin|bail')),
    'epassport': RegExp(_fold(r'পাসপোর্ট|passport|pasport')),
    'traffic_case': RegExp(_fold(r'ট্রাফিক|মামলা|লাইসেন্স|হেলমেট|সার্জেন্ট|traffic|mamla|licen|helmet|sergeant|fine|case|জরিমানা')),
    'extra_bus_fare': RegExp(_fold(r'ভাড়া|bhara|vara|fare|charge')),
    'online_gambling': RegExp(_fold(r'জুয়া|বেট|juya|ক্যাসিনো|jua|juwa|bet|gambl|casino')),
    'job_fraud': RegExp(_fold(r'চাকরি|বিদেশ|ভিসা|দালাল|এজেন্সি|chakri|bidesh|visa|dalal|agen|job|abroad|overseas|recruit|মালয়েশিয়া|সৌদি|দুবাই')),
    'hindu_inheritance': RegExp(_fold(r'হিন্দু|hindu')),
    'sim_in_my_name': RegExp(_fold(r'সিম|\bsim')),
    'facebook_hacked': RegExp(_fold(r'হ্যাক|hack|আইডি|account|অ্যাকাউন্ট|login|লগইন|password|পাসওয়ার্ড|\bid\b')),
    'bkash_fraud': RegExp(_fold(r'বিকাশ|নগদ|রকেট|ওটিপি|পিন|bkash|bikash|nagad|nogod|rocket|otp|\bpin\b|mobile bank')),
  };

  static String _fold(String s) => s
      .toLowerCase()
      .replaceAll('\u09DF', '\u09AF\u09BC')
      .replaceAll('\u09DC', '\u09A1\u09BC')
      .replaceAll('\u09DD', '\u09A2\u09BC');

  static final _violence = RegExp(r'নির্যাতন|মার|nirjaton|abus|beat', caseSensitive: false);
  static final _instalments = RegExp(r'কিস্তি|এনজিও|ঋণ|লোন|kisti|ngo\b|\bloan', caseSensitive: false);
  static final _notNeighbour = RegExp(
      r'শিক্ষক|স্যার|মালিক|বস|কাজের (মেয়ে|মেয়ে|লোক|ছেলে)|গৃহকর্মী|পুলিশ|ভাই|চাচা|বাবা|teacher|boss|employer|malik|maid|domestic worker|shikkhok|brother|uncle|father',
      caseSensitive: false);
  static final _cheatedOnWeight = RegExp(r'কম|মাপ|ঠক|kom|map|thok|less|short|under|cheat|scale|weigh', caseSensitive: false);
  static final _handsRaised = RegExp(r'হাত (তোলে|তুলে|তুলেছে|তুলছে)|hat (tole|tule|tulse)', caseSensitive: false);
  static final _receivedDamaged =
      RegExp(r'নষ্ট|ভাঙা|ছেঁড়া|ছেঁড়া|ছেড়া|ভুল|অন্য (জিনিস|পণ্য)|noshto|vanga|chera|vul|damaged|broken|defective|torn|wrong',
          caseSensitive: false);
  static final _asksHowMuchShare =
      RegExp(r'কত(টুকু|টা|খানি)? (ভাগ|অংশ|হিস্যা|সম্পত্তি|জমি)|koto(tuku|ta)? (vag|bhag|ongsho|jomi|shompotti|sompotti)|how much|what share', caseSensitive: false);
  static final _asksShare = RegExp(r'কত|অংশ|ভাগ|হিস্যা|koto|ongsho|bhag|\bvag|\bshare', caseSensitive: false);
  static final _otherMinorAge = RegExp(r'(^|[^0-9০-৯])(1[0-35-7]|১[০-৩৫-৭])([^0-9০-৯]|$)');

  /// The guided flow an earlier user turn started, most recent first (for follow-ups like "how long?").
  String? flowFromHistory(List<String> earlierUserTurns) {
    for (final t in earlierUserTurns.reversed) {
      final m = _fittingMatch(t);
      if (m != null && m.accepted) {
        final flow = _intents[m.intentId]?.flow;
        if (flow != null) return flow;
        return null; // the latest problem has no guided flow
      }
    }
    return null;
  }

  /// The verified answer for [question] in the requested language, or null (then the caller shows the
  /// rule-based guide). Inside a guided flow a follow-up ("what papers?") gets the flow's follow-up answer,
  /// unless the question is more clearly a new problem.
  BankHit? lookup(String question, {required bool isBangla, String? activeFlow}) {
    final lang = isBangla ? 'bn' : 'en';
    final im = _fittingMatch(question);
    if (activeFlow != null) {
      final fm = _followUpMatcher.match(question);
      if (fm != null && fm.accepted && (im == null || !im.accepted || fm.score > im.score)) {
        final a = _followUps['$activeFlow:${fm.intentId}']?[lang];
        final flowIntent = _intents.values.where((i) => i.flow == activeFlow).firstOrNull;
        if (a != null && flowIntent != null) {
          return BankHit(
            title: flowIntent.titles[lang] ?? '',
            drafts: flowIntent.drafts,
            intentId: flowIntent.id,
            category: flowIntent.category,
            flow: activeFlow,
            followUpType: fm.intentId,
            answer: a,
            match: fm,
          );
        }
        // A follow-up this flow has no verified answer for ("how much will it cost?") must not borrow another
        // problem's answer through a loose intent match. The flow's own verified answer is returned, marked, so the
        // app can say that this exact follow-up has no offline answer.
        final main = flowIntent?.answers[lang];
        if (flowIntent == null || main == null) return null;
        return BankHit(
          title: flowIntent.titles[lang] ?? '',
          drafts: flowIntent.drafts,
          intentId: flowIntent.id,
          category: flowIntent.category,
          flow: activeFlow,
          followUpType: null,
          unansweredFollowUp: fm.intentId,
          answer: main,
          match: fm,
        );
      }
    }
    if (im == null || !im.accepted) return null;
    final intent = _intents[im.intentId];
    final a = intent?.answers[lang];
    if (intent == null || a == null) return null;
    return BankHit(
        title: intent.titles[lang] ?? '',
        drafts: intent.drafts,
        intentId: intent.id,
        category: intent.category,
        flow: intent.flow,
        followUpType: null,
        answer: a,
        match: im);
  }
}
