import '../../domain/models/checklist_step.dart';

/// Immediate danger and violence, the same rules as the website (src/lib/emergency.ts).
///
/// When a citizen describes danger happening now, the first step they read is to call 999. The step is
/// worded conditionally, so it never states a fact the citizen did not say. 999 is a verified helpline.
class EmergencyDetector {
  EmergencyDetector._();

  /// Bangla য়, ড় and ঢ় come composed or as letter + nukta. Fold both texts and patterns to the composed form.
  static String fold(String s) => s
      .replaceAll('য়', 'য়')
      .replaceAll('ড়', 'ড়')
      .replaceAll('ঢ়', 'ঢ়');

  static RegExp _re(String pattern) => RegExp(fold(pattern), caseSensitive: false);

  /// Danger words that only matter together with "now" (an old beating is not an emergency).
  static final RegExp _danger = _re(
    r'\b(beat\w*|attack\w*|kill\w*|hit(?:ting)?|hurt\w*|break\w*\s+in(?:to)?|breaking|follow\w*|knife|gun|weapon|fire|threat\w*|stab\w*|marte|marche|mere|khun)\b|মারতে|মারছে|মেরে|খুন|ছুরি|অস্ত্র|আগুন|হামলা|হুমকি|পেটাচ্ছে',
  );
  static final RegExp _now = _re(
    r'\b(right\s+now|now|at\s+the\s+moment|tonight|currently|ekhon\w*|ekhuni)\b|এখনই|এখন|এই\s*মুহূর্তে|আজ\s*রাতে',
  );

  /// On their own these describe an emergency.
  static final RegExp _always = _re(
    r'\b(kidnap\w*|abduct\w*|on\s+fire|trapped|bleeding|unconscious|going\s+to\s+kill|bachao|bachan)\b|অপহরণ|আগুন\s*লেগেছে|আটকা\s*পড়েছে|রক্ত\s*ঝরছে|বাঁচান|বাঁচাও',
  );

  /// Someone is being beaten, abused or attacked (now or before). Such a message never gets a
  /// "family quarrel" reply.
  static final RegExp _violence = _re(
    r'\b(beat\w*|hit\s+me|hits\s+me|abus\w*|assault\w*|attack\w*|tortur\w*|rape\w*|mardhor|pitay)\b|মারধর|মারে|মারছে|মেরে|মারপিট|পেটায়|পেটাচ্ছে|নির্যাতন|ধর্ষণ|আঘাত|অ্যাসিড|এসিড|যৌতুক',
  );

  /// Thoughts of suicide or self-harm, in English, Bangla or Banglish. A false positive only adds a caring line.
  static final RegExp _selfHarm = _re(
    r"\b(suicid\w*|kill(?:ing)?\s+my\s*self|end(?:ing)?\s+(?:my|this)\s+life|take\s+my\s+(?:own\s+)?life|want\s+to\s+die|wanna\s+die|don'?t\s+want\s+to\s+(?:live|be\s+alive)|no\s+reason\s+to\s+live|hurt(?:ing)?\s+my\s*self|harm(?:ing)?\s+my\s*self|self[-\s]?harm|atto?ho(?:t|tt)a|atmo?ho(?:t|tt)a|attohoton|more\s+jete\s+chai|mor(?:e|te)\s+jabo|morte\s+chai|bachte\s+chai\s*na|nijeke\s+(?:shesh|mere)\s+(?:kore|felbo|dibo))\b|আত্মহত্যা|আত্মহনন|মরে\s*যেতে\s*চাই|মরতে\s*চাই|মরে\s*যাব|বাঁচতে\s*চাই\s*না|বাঁচার\s*ইচ্ছা\s*নেই|নিজেকে\s*(?:শেষ|মেরে)\s*(?:করে|ফেল)|গলায়\s*দড়ি|বিষ\s*খে(?:য়ে|তে|ব)",
  );

  /// 'self_harm', 'danger' or null, as the website names them. Self-harm first: its wording is the more careful one.
  static String? urgentKind(String text) {
    if (_selfHarm.hasMatch(fold(text))) return 'self_harm';
    return isImmediateDanger(text) ? 'danger' : null;
  }

  static bool isImmediateDanger(String text) {
    final t = fold(text);
    return _always.hasMatch(t) || (_now.hasMatch(t) && _danger.hasMatch(t));
  }

  static final RegExp _animalBite = _re(
    r'(?:কুকুর|বিড়াল|বানর|শিয়াল|বেজি).*(?:কামড়|আঁচড়)|\b(?:dogs?|cats?|monkeys?|fox)\b.*\b(?:bit|bites?|bitten|scratch\w*)\b|\b(?:kukur|biral|banor)\w*\b.*\b(?:kamor|kamr|achor)\w*',
  );
  static final RegExp _medicalEmergency = _re(
    r'সাপে?র?\s*(?:কামড়|কেটে|দংশন)|গিলে\s*ফেল|বিষক্রিয়া|অজ্ঞান|জ্ঞান\s*হারি|জ্ঞান\s*নেই|খিঁচুনি|শ্বাস\s*(?:নিতে\s*(?:পার|কষ্ট)|বন্ধ)|শ্বাসকষ্ট|বুকে\s*(?:খুব\s*|তীব্র\s*)?ব্যথা|বিদ্যুৎস্পৃষ্ট|কারেন্টে?র?\s*শক|পানিতে\s*ডুবে|স্ট্রোক\s*কর|হার্ট\s*অ্যাটাক|'
    r'\b(?:snake\s*bit\w*|bitten\s+by\s+a\s+snake|swallowed|poisoned|unconscious|fainted|seizure|(?:cannot|can.?t)\s+breathe|chest\s+pain|electrocuted|electric\s+shock|drown\w*|heart\s+attack|stroke|shap\w*\s+kamor\w*|shaper\s+kamor|oggan|gile\s+fel\w*)\b',
  );

  /// Fixed first aid for a bite or a medical emergency, or null. Never left to the on-device model: a garbled
  /// sentence here can hurt someone. It only says to wash a bite and to get medical help at once.
  static String? medicalFirstStep(String text, bool isBangla) {
    final t = fold(text);
    if (_medicalEmergency.hasMatch(t)) {
      return isBangla
          ? 'এটা জরুরি চিকিৎসার বিষয়, দেরি করবেন না। এখনই কাছের হাসপাতালের জরুরি বিভাগে নিয়ে যান। অ্যাম্বুলেন্স লাগলে ৯৯৯ নম্বরে ফোন করুন। ডাক্তার না বলা পর্যন্ত নিজে থেকে কোনো ওষুধ বা চিকিৎসা দেবেন না। কখন কী হয়েছে মনে রাখুন, ডাক্তারকে বলতে হবে।'
          : 'This is a medical emergency, so do not wait. Go to the emergency department of the nearest hospital now. Call 999 if you need an ambulance. Do not give any medicine or treatment until a doctor says so. Remember what happened and when, so you can tell the doctor.';
    }
    if (_animalBite.hasMatch(t)) {
      return isBangla
          ? 'আগে ক্ষতটা সাবান আর প্রচুর পরিষ্কার পানি দিয়ে অন্তত ১৫ মিনিট ধরে ধুয়ে নিন। তারপর আজই কাছের সরকারি হাসপাতালে যান, ক্ষত ছোট হলেও। জলাতঙ্কের টিকা লাগবে কি না, ডাক্তার বলে দেবেন; এতে দেরি করা বিপজ্জনক। প্রাণীটা কার আর টিকা দেওয়া ছিল কি না জেনে রাখুন। চিকিৎসার কাগজ, রসিদ আর ক্ষতের ছবি রাখুন, মালিকের সাথে কথা বলতে কাজে লাগবে।'
          : 'First wash the wound with soap and plenty of clean water for at least 15 minutes. Then go to the nearest government hospital today, even if the wound is small. The doctor will say whether a rabies vaccine is needed; waiting is dangerous. Find out whose animal it is and whether it was vaccinated. Keep the medical papers, receipts and photos of the wound; they help when you talk to the owner.';
    }
    return null;
  }

  static bool describesViolence(String text) => _violence.hasMatch(fold(text));

  static ChecklistStep emergencyStep(bool isBangla) => ChecklistStep(
        id: 'emergency-999',
        text: isBangla
            ? 'আপনি বা অন্য কেউ এই মুহূর্তে বিপদে থাকলে সবার আগে ৯৯৯ নম্বরে (জাতীয় জরুরি সেবা) ফোন করুন। নিরাপদ জায়গায় সরে যান, তারপর নিচের ধাপগুলো দেখুন।'
            : 'If you or anyone else is in danger right now, call 999 (National Emergency Service) before anything else. Move to a safe place, then follow the steps below.',
        completed: false,
      );

  /// Puts the 999 step first when [message] describes immediate danger. Safe to call more than once.
  static List<ChecklistStep> withEmergencyStep(List<ChecklistStep> steps, String message, bool isBangla) {
    if (!isImmediateDanger(message)) return steps;
    if (steps.isNotEmpty && steps.first.id == 'emergency-999') return steps;
    return [emergencyStep(isBangla), ...steps.where((s) => s.id != 'emergency-999')];
  }
}
