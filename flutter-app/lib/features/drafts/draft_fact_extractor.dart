import '../../domain/models/draft_document.dart';

/// Draft auto-fill from the citizen's own words (2026-12-09). Deterministic and conservative: a field is
/// filled only when the citizen wrote it explicitly in one of their messages, behind a clear marker
/// ("আমার নাম …", "my name is …", a BD mobile number, "… থানা", "৳ / টাকা", "রোল নং …"). It never reads
/// the generated answer (that text holds fines and section numbers, not the citizen's facts), and it never
/// guesses: anything not found stays empty for the citizen to fill in.
///
/// Mirrors src/lib/draftFactExtractor.ts on the website; keep both in step.
class DraftFactExtractor {
  DraftFactExtractor._();

  static const _correctionTypes = {
    DocumentType.board_certificate_correction,
    DocumentType.birth_registration_correction,
    DocumentType.nid_correction_statement,
    DocumentType.affidavit_name_correction,
  };

  static final Set<String> _stop = <String>{
    'এবং', 'আর', 'আমি', 'আমার', 'আমাকে', 'আমরা', 'থেকে', 'ভুল', 'সঠিক', 'সংশোধন', 'পরিবর্তন', 'বদল', 'এসেছে',
    'হয়েছে', 'লেখা', 'আছে', 'বয়স', 'পিতা', 'মাতা', 'ঠিকানা', 'মোবাইল', 'ফোন', 'নম্বর', 'থাকি', 'করি', 'কিন্তু',
    'তাই', 'যে', 'and', 'i', 'im', "i'm", 'from', 'my', 'is', 'am', 'but', 'so', 'the', 'who', 'wrong', 'correct',
    'phone', 'mobile', 'age', 'address', 'live', 'work',
  }.map(_nfc).toSet();

  static const _months =
      'January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|জানুয়ারি|ফেব্রুয়ারি|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্টেম্বর|অক্টোবর|নভেম্বর|ডিসেম্বর';

  static RegExp _re(String p, {bool ci = false}) => RegExp(_nfc(p), caseSensitive: !ci, unicode: true);

  static String _nfc(String s) => s
      .replaceAll('য়', 'য়')
      .replaceAll('ড়', 'ড়')
      .replaceAll('ঢ়', 'ঢ়');

  static String _norm(String s) {
    const bn = '০১২৩৪৫৬৭৮৯';
    final b = StringBuffer();
    for (final r in _nfc(s).runes) {
      final c = String.fromCharCode(r);
      final i = bn.indexOf(c);
      b.write(i >= 0 ? '$i' : c);
    }
    return b.toString().replaceAll(RegExp(r'[ \t]+'), ' ');
  }

  static bool _isStop(String w) => _stop.contains(_nfc(w.toLowerCase()));
  static bool _latin(String s) => RegExp(r'[a-zA-Z]').hasMatch(s);

  static String _cut(String phrase, int maxWords) {
    final out = <String>[];
    for (final raw in phrase.trim().split(RegExp(r'\s+'))) {
      final w = raw.replaceAll(RegExp(r'''[।,.;:!?()"“”'‘’]+$'''), '');
      if (w.isEmpty || _isStop(w)) break;
      out.add(w);
      if (raw != w || out.length >= maxWords) break;
    }
    return out.join(' ');
  }

  static String _dropLeadingStops(String s) {
    final words = s.trim().split(RegExp(r'\s+'));
    while (words.length > 1 && _isStop(words.first)) {
      words.removeAt(0);
    }
    return _cut(words.join(' '), 5);
  }

  static String _stripLead(String s) {
    final words = s.trim().split(RegExp(r'\s+'));
    final lead = _re(r'^(সঠিক|নাম|আমার|বাবার|মায়ের|my|the|correct)$', ci: true);
    while (words.length > 1 && lead.hasMatch(words.first)) {
      words.removeAt(0);
    }
    return words.join(' ');
  }

  static String _first(String t, List<RegExp> patterns, String Function(RegExpMatch m) pick) {
    for (final re in patterns) {
      final m = re.firstMatch(t);
      if (m != null) {
        final v = pick(m).trim();
        if (v.isNotEmpty) return v;
      }
    }
    return '';
  }

  static Map<String, String> _extractFrom(String t, bool correction, bool isGd) {
    final f = <String, String>{};

    f['name'] = _first(t, [
      _re(r'আমার নাম\s*(?:হলো|হল|:)?\s+(\S+(?:\s+\S+){0,3})'),
      _re(r'\bmy name is\s+(\S+(?:\s+\S+){0,3})', ci: true),
    ], (m) => _cut(m.group(1)!, 4));

    if (!correction) {
      f['fatherOrHusbandName'] = _first(t, [
        _re(r'(?:পিতার নাম|বাবার নাম|স্বামীর নাম|পিতা\s*[:：]|স্বামী\s*[:：])\s*(?:হলো|হল|:)?\s+(\S+(?:\s+\S+){0,3})'),
        _re(r"\b(?:father'?s?|husband'?s?)\s+name\s*(?:is|:)?\s+(\S+(?:\s+\S+){0,3})", ci: true),
      ], (m) => _cut(m.group(1)!, 4));
      f['motherName'] = _first(t, [
        _re(r'(?:মাতার নাম|মায়ের নাম|মাতা\s*[:：])\s*(?:হলো|হল|:)?\s+(\S+(?:\s+\S+){0,3})'),
        _re(r"\bmother'?s?\s+name\s*(?:is|:)?\s+(\S+(?:\s+\S+){0,3})", ci: true),
      ], (m) => _cut(m.group(1)!, 4));
      f['permanentAddress'] = _first(t, [
        _re(r'(?:স্থায়ী ঠিকানা|স্থায়ী ঠিকানা|permanent address)\s*[:：]\s*([^\n।]+)', ci: true),
      ], (m) {
        final v = m.group(1)!.replaceAll(RegExp(r'[,\s]+$'), '');
        return v.length > 120 ? v.substring(0, 120) : v;
      });
      final nidRaw = _re(
              r'(?:এনআইডি|জাতীয় পরিচয়\s*পত্র|জাতীয় পরিচয়\s*পত্র|NID)\s*(?:নং|নম্বর|no\.?|number)?\s*[:：]?\s*(\d{10}|\d{13}|\d{17})(?!\d)',
              ci: true)
          .firstMatch(t);
      if (nidRaw != null) f['nidNumber'] = nidRaw.group(1)!;
    }

    final phone = RegExp(r'(?<!\d)(?:\+?88[- ]?)?(01[3-9]\d{2}[- ]?\d{6})(?!\d)').firstMatch(t);
    if (phone != null) f['contact'] = phone.group(1)!.replaceAll(RegExp(r'[- ]'), '');

    f['address'] = _first(t, [
      _re(r'(?:বর্তমান ঠিকানা|ঠিকানা|address)\s*[:：]\s*([^\n।]+)', ci: true),
      _re(r'\bI live (?:in|at)\s+([^.\n]+)', ci: true),
      _re(r'আমার বাসা\s+([^।\n]+?)(?:\s*তে|\s*য়)?\s*(?:।|$|\n)'),
    ], (m) {
      final v = m.group(1)!.replaceAll(RegExp(r'[,\s]+$'), '');
      return v.length > 120 ? v.substring(0, 120) : v;
    });

    final thana = _re(r'(?:^|\s)([^\s,।]+)\s+(?:থানা|থানায়|থানার)(?=[\s,।]|$)').firstMatch(t) ??
        RegExp(r'\b([A-Z][a-z]+)\s+(?:police station|thana)\b').firstMatch(t);
    final district = _re(r'(?:^|\s)([^\s,।]+)\s+জেলা(?:য়|র)?(?=[\s,।]|$)').firstMatch(t) ??
        RegExp(r'\b([A-Z][a-z]+)\s+district\b').firstMatch(t);
    final place = <String>[];
    if (thana != null && !_isStop(thana.group(1)!)) {
      final w = thana.group(1)!;
      place.add(_latin(w) ? '$w Police Station' : '$w থানা');
    }
    if (district != null && !_isStop(district.group(1)!)) {
      final w = district.group(1)!;
      place.add(_latin(w) ? '$w District' : '$w জেলা');
    }
    if (place.isNotEmpty) {
      f['place'] = place.join(', ');
      if (isGd && thana != null && !_isStop(thana.group(1)!)) {
        f['recipient'] = 'ভারপ্রাপ্ত কর্মকর্তা (OC), ${place.join(', ')}';
      }
    }

    if (!correction) {
      f['date'] = _first(t, [
        RegExp(r'(?<!\d)(\d{1,2}[/.-]\d{1,2}[/.-](?:19|20)\d{2})(?!\d)'),
        _re('(?<!\\d)(\\d{1,2}\\s+(?:$_months),?\\s+(?:19|20)\\d{2})(?!\\d)', ci: true),
        _re('((?:$_months)\\s+\\d{1,2},?\\s+(?:19|20)\\d{2})(?!\\d)', ci: true),
      ], (m) => m.group(1)!);
      f['incidentTime'] = _first(t, [
        _re(r'((?:সকাল|দুপুর|বিকাল|বিকেল|সন্ধ্যা|রাত|ভোর)\s*\d{1,2}(?::\d{2})?\s*(?:টা|টার|ঘটিকা)?)'),
        RegExp(r'\b(\d{1,2}(?::\d{2})?\s*(?:am|pm|a\.m\.|p\.m\.))\b', caseSensitive: false),
      ], (m) => m.group(1)!.trim());
    }

    if (isGd) {
      final imeiRe = _re(r'(?:imei|আইএমইআই)\s*[12১২]?\s*(?:নং|নম্বর|no\.?|number|#)?\s*[:：-]?\s*(\d{14,16})(?!\d)', ci: true);
      final imeis = <String>[];
      for (final m in imeiRe.allMatches(t)) {
        final val = m.group(1)!;
        if (!imeis.contains(val)) imeis.add(val);
      }
      if (imeis.isNotEmpty) f['phoneImei1'] = imeis[0];
      if (imeis.length > 1) f['phoneImei2'] = imeis[1];

      final brandModel = RegExp(
        r'\b((?:Samsung|iPhone|Apple|Xiaomi|Redmi|Poco|Oppo|Vivo|Realme|OnePlus|Huawei|Honor|Nokia|Motorola|Walton|Symphony|Tecno|Infinix|Itel|Google\s+Pixel|Sony|Asus|Lenovo)(?:\s+[A-Za-z0-9+_-]+){0,3})',
        caseSensitive: false,
      ).firstMatch(t);
      if (brandModel != null) {
        f['phoneBrandModel'] = brandModel
            .group(1)!
            .replaceAll(_re(r'\s+(?:phone|mobile|handset|set|ফোন|মোবাইল|সেট).*$', ci: true), '')
            .trim();
      }

      final colorMatch = _re(r'(?:রঙ|রং|color|colour)\s*[:：]?\s*([^\s,।]+(?:\s+[^\s,।]+)?)', ci: true).firstMatch(t);
      if (colorMatch != null && !_isStop(colorMatch.group(1)!.toLowerCase())) {
        f['phoneColor'] = colorMatch.group(1)!.trim();
      }

      final lostCue = _re(r'হারিয়ে|হারানো|হারায়ে|খুঁজে পাচ্ছি না|\b(?:lost|missing\s+(?:my|the)|misplaced|hariye\w*|harano)\b', ci: true).hasMatch(t);
      final missingPersonCue = _re(r'নিখোঁজ|খুঁজে পাওয়া যাচ্ছে না|বাসা থেকে বের হয়ে|\b(?:missing\s+(?:person|child|son|daughter|brother|sister|husband|wife|father|mother)|nikhoj)\b', ci: true).hasMatch(t);
      final threatCue = _re(r'হুমকি|ভয় দেখ|হয়রানি|ব্ল্যাকমেইল|নিরাপত্তাহীন|\b(?:threat\w*|intimidat\w*|harass\w*|blackmail\w*|humki)\b', ci: true).hasMatch(t);
      final foundCue = _re(r'কুড়িয়ে পেয়েছি|পেয়েছি|প্রাপ্তি|\b(?:found\s+(?:a|an|this|someone))\b', ci: true).hasMatch(t);
      final mobileCue = _re(r'মোবাইল|স্মার্টফোন|হ্যান্ডসেট|ফোন|\b(?:mobile|phone|smartphone|handset|iphone)\b', ci: true).hasMatch(t) ||
          (f['phoneImei1']?.isNotEmpty ?? false) ||
          (f['phoneBrandModel']?.isNotEmpty ?? false);
      final docCue = _re(r'এনআইডি|জাতীয় পরিচয়\s*পত্র|পাসপোর্ট|সার্টিফিকেট|সনদ|ড্রাইভিং লাইসেন্স|লাইসেন্স|চেক বই|ব্যাংক কার্ড|এটিএম|\b(?:nid|passport|certificate|driving\s+licen[cs]e|bank\s+card|cheque\s+book)\b', ci: true).hasMatch(t);

      if (missingPersonCue) {
        f['gdKind'] = 'missing_person';
      } else if (threatCue && !lostCue) {
        f['gdKind'] = 'threat';
        final threatPhone = _re(r'(?:নম্বর|number|num)\s*[:：]?\s*(\+?88[- ]?)?(01[3-9]\d{2}[- ]?\d{6})\s*(?:থেকে|from)?', ci: true).firstMatch(t);
        if (threatPhone != null) f['threatChannel'] = threatPhone.group(2)!.replaceAll(RegExp(r'[- ]'), '');
      } else if (foundCue && !lostCue) {
        f['gdKind'] = 'found';
      } else if (lostCue || (f['phoneImei1']?.isNotEmpty ?? false)) {
        if (mobileCue) {
          f['gdKind'] = 'lost_mobile';
        } else if (docCue) {
          f['gdKind'] = 'lost_document';
          if (_re(r'এনআইডি|জাতীয় পরিচয়\s*পত্র|\bnid\b', ci: true).hasMatch(t)) {
            f['lostDocType'] = 'nid';
            if ((f['nidNumber'] ?? '').isNotEmpty) f['lostDocNumber'] = f['nidNumber']!;
          } else if (_re(r'পাসপোর্ট|\bpassport\b', ci: true).hasMatch(t)) {
            f['lostDocType'] = 'passport';
            final pp = _re(r'(?:পাসপোর্ট|passport)\s*(?:নং|নম্বর|no\.?|number)?\s*[:：]?\s*([A-Z]{1,2}\d{6,9})', ci: true).firstMatch(t);
            if (pp != null) f['lostDocNumber'] = pp.group(1)!;
          } else if (_re(r'সার্টিফিকেট|সনদ|\bcertificate\b', ci: true).hasMatch(t)) {
            f['lostDocType'] = 'certificate';
          } else if (_re(r'ড্রাইভিং লাইসেন্স|লাইসেন্স|\blicen[cs]e\b', ci: true).hasMatch(t)) {
            f['lostDocType'] = 'driving_license';
          } else if (_re(r'ব্যাংক কার্ড|চেক বই|এটিএম|\b(?:bank\s+card|cheque\s+book)\b', ci: true).hasMatch(t)) {
            f['lostDocType'] = 'bank_card';
          } else {
            f['lostDocType'] = 'other_doc';
          }
        } else {
          f['gdKind'] = 'lost';
        }
      }
    }

    f['respondent'] = _first(t, [
      _re(r'(?:কোম্পানির নাম|প্রতিষ্ঠানের নাম|মালিকের নাম|আসামির নাম|অভিযুক্তের নাম|দোকানের নাম|বিবাদীর নাম)\s*(?:হলো|হল|:)?\s+(\S+(?:\s+\S+){0,4})'),
      _re(r'(?:^|\s)((?:[^\s,।]+\s+){0,3}(?:লিমিটেড|লিঃ|গার্মেন্টস|ফ্যাক্টরি|টেক্সটাইল))(?=[\s,।]|$)'),
      RegExp(r"\b(?:my employer|the company|the factory|the shop|the accused|opposite party)\s+(?:is|named|called)\s+([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,4})"),
      RegExp(r"\b([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,3}\s+(?:Ltd\.?|Limited|Garments|Textiles?|Factory))"),
    ], (m) => _dropLeadingStops(m.group(1)!).replaceAll(RegExp(r'[,।]+$'), ''));

    final amount = RegExp(r'(?:৳|tk\.?|bdt)\s*(\d[\d,]*(?:\.\d+)?)', caseSensitive: false).firstMatch(t) ??
        RegExp(r'(?<![\d/])(\d[\d,]*(?:\.\d+)?)\s*(?:টাকা|taka|tk\b|bdt\b|/-)', caseSensitive: false).firstMatch(t);
    if (amount != null) f['amount'] = '${amount.group(1)} টাকা';

    final cheque = _re(r'(?:চেক|cheque|check)\s*(?:নং|নম্বর|no\.?|number|#)\s*[:：]?\s*([A-Za-z]{0,3}\d[\d-]{3,})', ci: true)
        .firstMatch(t);
    if (cheque != null) f['chequeNo'] = cheque.group(1)!;

    final caseNo =
        _re(r'(?:মামলা|জিআর|সিআর|case|gr|cr)\s*(?:নং|নম্বর|no\.?|number|#)\s*[:：]?\s*(\d[\d/-]*)', ci: true).firstMatch(t);
    if (caseNo != null) f['caseNo'] = caseNo.group(1)!;

    if (correction) {
      f['institution'] = _first(t, [
        _re(r'(?:^|\s)((?:[^\s,।]+\s+){1,3}(?:উচ্চ বিদ্যালয়|বিদ্যালয়|স্কুল|কলেজ|মাদ্রাসা))(?=[\s,।]|$)'),
        RegExp(r"\b((?:[A-Z][\w.'-]*\s+){1,4}(?:High School|School|College|Madrasa|Madrasah))\b"),
      ], (m) {
        final words = m.group(1)!.trim().split(RegExp(r'\s+'));
        while (words.length > 1 && _isStop(words.first)) {
          words.removeAt(0);
        }
        return words.join(' ');
      });

      final details = <String>[];
      final exam = _re(r'(?:^|[\s(])(এসএসসি|এইচএসসি|জেএসসি|জেডিসি|দাখিল|আলিম|SSC|HSC|JSC|JDC|Dakhil|Alim)(?=[\s,।)]|$)', ci: true)
          .firstMatch(t);
      if (exam != null) {
        details.add(exam.group(1)!);
        final year = RegExp(r'(?<!\d)((?:19|20)\d{2})(?!\d)').firstMatch(t.substring(exam.start));
        if (year != null) details.add(year.group(1)!);
      }
      final board = _re(r'(?:^|\s)([^\s,।]+)\s+(?:শিক্ষা\s*)?বোর্ড').firstMatch(t) ??
          RegExp(r'\b([A-Z][a-z]+)\s+(?:education\s+)?board\b', caseSensitive: false).firstMatch(t);
      if (board != null) {
        final w = board.group(1)!;
        if (!_isStop(w) && !_re(r'^(শিক্ষা|education|the)$', ci: true).hasMatch(w)) {
          details.add(_latin(w) ? '$w Board' : '$w বোর্ড');
        }
      }
      final roll = _re(r'(?:রোল|roll)\s*(?:নং|নম্বর|no\.?|number)?\s*[:：]?\s*(\d{3,})', ci: true).firstMatch(t);
      if (roll != null) details.add(roll.group(0)!.contains('রোল') ? 'রোল ${roll.group(1)}' : 'Roll ${roll.group(1)}');
      final reg = _re(r'(?:রেজিস্ট্রেশন|রেজি\.?|registration|reg\.?)\s*(?:নং|নম্বর|no\.?|number)?\s*[:：]?\s*(\d{4,})', ci: true)
          .firstMatch(t);
      if (reg != null) {
        details.add(reg.group(0)!.contains('রেজি') ? 'রেজিস্ট্রেশন ${reg.group(1)}' : 'Reg. ${reg.group(1)}');
      }
      final nid = _re(r'(?:এনআইডি|জাতীয় পরিচয়\s*পত্র|NID)\s*(?:নং|নম্বর|no\.?|number)?\s*[:：]?\s*(\d{10}|\d{13}|\d{17})(?!\d)', ci: true)
          .firstMatch(t);
      if (nid != null) details.add('NID ${nid.group(1)}');
      final brn = _re(r'(?:জন্ম\s*নিবন্ধন|birth\s+registration|BRN|BDRIS)\s*(?:নং|নম্বর|no\.?|number)?\s*[:：]?\s*(\d{17})(?!\d)', ci: true)
          .firstMatch(t);
      if (brn != null) details.add('জন্ম নিবন্ধন ${brn.group(1)}');
      if (details.isNotEmpty) f['documentDetails'] = details.join(', ');

      final swapBn = _re(r'''["“']?([^"“”'\s,।]+(?:\s+[^"“”'\s,।]+){0,2})["”']?\s*(?:-?এর|-?র)?\s*(?:জায়গায়|বদলে|পরিবর্তে)\s*["“']?([^"“”'\s,।]+(?:\s+[^"“”'\s,।]+){0,2}?)["”']?\s*(?:লেখা|লিখেছে|এসেছে|ছাপা)''')
          .firstMatch(t);
      final swapEn = RegExp(r'''["“']?([^"“”',.]+?)["”']?\s+(?:is\s+)?(?:written|printed|spelled|spelt)?\s*instead of\s+["“']?([^"“”',.]+?)["”']?(?:[,.]|$)''',
              caseSensitive: false)
          .firstMatch(t);
      final wrongLbl = _re(r'''(?:ভুল(?:\s*তথ্য)?|wrong(?:\s*entry)?)\s*[:：]\s*["“']?([^"“”'\n,।]+)''', ci: true).firstMatch(t);
      final rightLbl =
          _re(r'''(?:সঠিক(?:\s*তথ্য)?|correct(?:\s*entry)?|should be|হওয়ার কথা|হবে)\s*[:：]?\s*["“']([^"“”'\n]+)["”']''', ci: true)
              .firstMatch(t);
      if (swapBn != null) {
        f['correctEntry'] = _stripLead(swapBn.group(1)!);
        f['wrongEntry'] = swapBn.group(2)!.trim();
      } else if (swapEn != null) {
        f['wrongEntry'] = swapEn.group(1)!.replaceFirst(RegExp(r'^.*\b(?:as|is)\s+', caseSensitive: false), '').trim();
        f['correctEntry'] = swapEn.group(2)!.trim();
      }
      if ((f['wrongEntry'] ?? '').isEmpty && wrongLbl != null) f['wrongEntry'] = wrongLbl.group(1)!.trim();
      if ((f['correctEntry'] ?? '').isEmpty && rightLbl != null) f['correctEntry'] = rightLbl.group(1)!.trim();
    }

    f.removeWhere((_, v) => v.trim().isEmpty);
    return f;
  }

  /// Facts the citizen wrote in their own messages. A value from a later message replaces an earlier one
  /// (a citizen correcting a number); a field none of them carries is absent from the map.
  static Map<String, String> extract(List<String> userMessages, [DocumentType? type]) {
    final correction = type != null && _correctionTypes.contains(type);
    final isGd = type == DocumentType.gd;
    final out = <String, String>{};
    for (final msg in userMessages.reversed) {
      if (msg.trim().isEmpty) continue;
      _extractFrom(_norm(msg), correction, isGd).forEach((k, v) => out.putIfAbsent(k, () => v));
    }
    return out;
  }
}
