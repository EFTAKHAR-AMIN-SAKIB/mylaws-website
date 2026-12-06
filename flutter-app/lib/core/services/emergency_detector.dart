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

  static bool isImmediateDanger(String text) {
    final t = fold(text);
    return _always.hasMatch(t) || (_now.hasMatch(t) && _danger.hasMatch(t));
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
