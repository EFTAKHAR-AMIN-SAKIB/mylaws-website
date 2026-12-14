/// A government or court service, step by step (roadmap 3.1), as shipped in
/// assets/corpus/procedures.json by scripts/export_app_corpus.mjs. The website's
/// src/data/corpus/procedures.json is the only source of truth; never edit the app copy by hand.
///
/// Every fee, time limit and sourced step carries a `sourceId` (a provision id in the bundled
/// corpus), so the app never shows a fee, deadline or office that is not traceable to the law
/// (flutter-app/AGENTS.md: no fee, deadline or office in UI code).
class BilingualText {
  final String bn;
  final String en;

  const BilingualText({required this.bn, required this.en});

  factory BilingualText.fromJson(Map<String, dynamic>? json) => BilingualText(
        bn: json?['bn']?.toString() ?? '',
        en: json?['en']?.toString() ?? '',
      );

  String of(String languageCode) => languageCode == 'bn' ? bn : en;

  Map<String, dynamic> toJson() => {'bn': bn, 'en': en};
}

/// Text that must trace to a provision (a time limit, what to do if refused).
class SourcedText extends BilingualText {
  final String sourceId;

  const SourcedText({required super.bn, required super.en, required this.sourceId});

  factory SourcedText.fromJson(Map<String, dynamic> json) => SourcedText(
        bn: json['bn']?.toString() ?? '',
        en: json['en']?.toString() ?? '',
        sourceId: json['sourceId']?.toString() ?? '',
      );

  @override
  Map<String, dynamic> toJson() => {...super.toJson(), 'sourceId': sourceId};
}

class ProcedureFee {
  final BilingualText condition;

  /// null when the fee depends on the case and the source gives no single amount.
  final num? amountBdt;
  final String sourceId;

  const ProcedureFee({required this.condition, required this.amountBdt, required this.sourceId});

  factory ProcedureFee.fromJson(Map<String, dynamic> json) => ProcedureFee(
        condition: BilingualText.fromJson(json['condition'] as Map<String, dynamic>?),
        amountBdt: json['amountBdt'] as num?,
        sourceId: json['sourceId']?.toString() ?? '',
      );

  Map<String, dynamic> toJson() => {
        'condition': condition.toJson(),
        'amountBdt': amountBdt,
        'sourceId': sourceId,
      };
}

class ProcedureStep extends BilingualText {
  final int order;

  /// null only for neutral practical advice ("keep a photocopy").
  final String? sourceId;

  const ProcedureStep({required this.order, required super.bn, required super.en, this.sourceId});

  factory ProcedureStep.fromJson(Map<String, dynamic> json) => ProcedureStep(
        order: (json['order'] as num?)?.toInt() ?? 0,
        bn: json['bn']?.toString() ?? '',
        en: json['en']?.toString() ?? '',
        sourceId: json['sourceId'] as String?,
      );

  @override
  Map<String, dynamic> toJson() => {
        'order': order,
        ...super.toJson(),
        if (sourceId != null) 'sourceId': sourceId,
      };
}

class ProcedureRecord {
  final String id;
  final String lifeStage;
  final String topic;
  final BilingualText title;

  /// Provision ids the procedure rests on.
  final List<String> legalBasis;
  final String office;
  final String? onlineUrl;
  final BilingualText? onlineLabel;
  final List<BilingualText> documents;
  final List<ProcedureFee> fees;
  final SourcedText? timeLimit;
  final List<ProcedureStep> steps;
  final SourcedText? ifRefused;
  final String? draftType;
  final List<String> sourceUrls;
  final String retrievalDate;

  /// auto_checked | verified | lawyer_reviewed
  final String reviewStatus;
  final String contentHash;

  const ProcedureRecord({
    required this.id,
    required this.lifeStage,
    required this.topic,
    required this.title,
    required this.legalBasis,
    required this.office,
    this.onlineUrl,
    this.onlineLabel,
    this.documents = const [],
    this.fees = const [],
    this.timeLimit,
    this.steps = const [],
    this.ifRefused,
    this.draftType,
    this.sourceUrls = const [],
    required this.retrievalDate,
    required this.reviewStatus,
    this.contentHash = '',
  });

  factory ProcedureRecord.fromJson(Map<String, dynamic> json) {
    List<T> list<T>(String key, T Function(Map<String, dynamic>) f) =>
        (json[key] as List<dynamic>?)?.map((e) => f(e as Map<String, dynamic>)).toList() ?? <T>[];
    final online = json['online'] as Map<String, dynamic>?;
    final steps = list('steps', ProcedureStep.fromJson)..sort((a, b) => a.order.compareTo(b.order));
    return ProcedureRecord(
      id: json['id']?.toString() ?? '',
      lifeStage: json['lifeStage']?.toString() ?? '',
      topic: json['topic']?.toString() ?? '',
      title: BilingualText.fromJson(json['title'] as Map<String, dynamic>?),
      legalBasis: (json['legalBasis'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      office: json['office']?.toString() ?? '',
      onlineUrl: online?['url'] as String?,
      onlineLabel: online == null ? null : BilingualText.fromJson(online['label'] as Map<String, dynamic>?),
      documents: list('documents', BilingualText.fromJson),
      fees: list('fees', ProcedureFee.fromJson),
      timeLimit: json['timeLimit'] == null ? null : SourcedText.fromJson(json['timeLimit'] as Map<String, dynamic>),
      steps: steps,
      ifRefused: json['ifRefused'] == null ? null : SourcedText.fromJson(json['ifRefused'] as Map<String, dynamic>),
      draftType: json['draftType'] as String?,
      sourceUrls: (json['sourceUrls'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      retrievalDate: json['retrievalDate']?.toString() ?? '',
      reviewStatus: json['reviewStatus']?.toString() ?? 'auto_checked',
      contentHash: json['contentHash']?.toString() ?? '',
    );
  }

  /// Every provision id this procedure relies on (legal basis, fees, time limit, steps, refusal).
  List<String> get sourceIds => <String>{
        ...legalBasis,
        ...fees.map((f) => f.sourceId),
        if (timeLimit != null) timeLimit!.sourceId,
        ...steps.map((s) => s.sourceId).whereType<String>(),
        if (ifRefused != null) ifRefused!.sourceId,
      }.where((id) => id.isNotEmpty).toList();
}
