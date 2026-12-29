// Type names are wire values shared with the web contract (e.g. "cheque_dishonour"); keep them.
// ignore_for_file: constant_identifier_names
import '../drafts/draft_template_catalog.dart';
import 'fact.dart';

/// A kind of draft. The 15 built in are constants (the web contract's ids); a law pack's templates can add
/// more, which [values] then lists too. Everything a type says about itself (title, recipient, fields, the
/// text) comes from its template in [DraftTemplateCatalog], not from code, so a law pack can correct it.
///
/// No == override: equal names are the same instance ([fromString] hands out one per name), which keeps
/// `switch` and `const` sets over the built-in types working as they did when this was an enum.
class DocumentType {
  final String name;
  const DocumentType._(this.name);

  static const gd = DocumentType._('gd');
  static const cheque_dishonour = DocumentType._('cheque_dishonour');
  static const dife = DocumentType._('dife');
  static const dncrp = DocumentType._('dncrp');
  static const domestic_violence = DocumentType._('domestic_violence');
  static const family_maintenance = DocumentType._('family_maintenance');
  static const land_mutation = DocumentType._('land_mutation');
  static const land_crime_complaint = DocumentType._('land_crime_complaint');
  static const possession_recovery = DocumentType._('possession_recovery');
  static const bail_petition = DocumentType._('bail_petition');
  static const board_certificate_correction = DocumentType._('board_certificate_correction');
  static const birth_registration_correction = DocumentType._('birth_registration_correction');
  static const nid_correction_statement = DocumentType._('nid_correction_statement');
  static const affidavit_name_correction = DocumentType._('affidavit_name_correction');
  static const succession_certificate_petition = DocumentType._('succession_certificate_petition');

  /// The types every build of the app knows (the web contract's DocumentType).
  static const List<DocumentType> builtIn = [
    gd,
    cheque_dishonour,
    dife,
    dncrp,
    domestic_violence,
    family_maintenance,
    land_mutation,
    land_crime_complaint,
    possession_recovery,
    bail_petition,
    board_certificate_correction,
    birth_registration_correction,
    nid_correction_statement,
    affidavit_name_correction,
    succession_certificate_petition,
  ];

  static final Map<String, DocumentType> _added = {};

  static DocumentType _of(String id) {
    for (final t in builtIn) {
      if (t.name == id) return t;
    }
    return _added.putIfAbsent(id, () => DocumentType._(id));
  }

  /// Every draft type there is a template for: the built-in ones, then those a law pack adds.
  static List<DocumentType> get values => [
        ...builtIn,
        for (final t in DraftTemplateCatalog.instance.templates)
          if (!builtIn.any((b) => b.name == t.id)) _of(t.id),
      ];

  static DocumentType fromString(String? val) {
    if (val == null) return DocumentType.gd;
    final normalized = val.trim().toLowerCase();
    switch (normalized) {
      case 'cheque_dishonour':
      case 'chequedishonour':
      case 'cheque':
      case 'dishonour':
        return DocumentType.cheque_dishonour;
      case 'bail_petition':
      case 'bailpetition':
      case 'bail':
        return DocumentType.bail_petition;
      case 'domestic_violence':
      case 'domesticviolence':
        return DocumentType.domestic_violence;
      case 'family_maintenance':
      case 'familymaintenance':
        return DocumentType.family_maintenance;
      case 'land_mutation':
      case 'landmutation':
        return DocumentType.land_mutation;
      case 'land_crime_complaint':
      case 'landcrimecomplaint':
        return DocumentType.land_crime_complaint;
      case 'possession_recovery':
      case 'possessionrecovery':
      case 'civil_court':
      case 'civilcourt':
        return DocumentType.possession_recovery;
      case 'dife':
        return DocumentType.dife;
      case 'board_certificate_correction':
      case 'boardcertificatecorrection':
      case 'certificate_correction':
        return DocumentType.board_certificate_correction;
      case 'birth_registration_correction':
      case 'birthregistrationcorrection':
      case 'birth_certificate_correction':
        return DocumentType.birth_registration_correction;
      case 'nid_correction':
      case 'nidcorrection':
      case 'nid_correction_statement':
      case 'nidcorrectionstatement':
        return DocumentType.nid_correction_statement;
      case 'affidavit_name_correction':
      case 'affidavitnamecorrection':
      case 'name_correction_affidavit':
        return DocumentType.affidavit_name_correction;
      case 'succession_certificate_petition':
      case 'successioncertificatepetition':
      case 'succession_certificate':
        return DocumentType.succession_certificate_petition;
      case 'dncrp':
        return DocumentType.dncrp;
      case 'gd':
        return DocumentType.gd;
      default:
        // A type a law pack's templates added.
        if (DraftTemplateCatalog.instance.has(normalized)) return _of(normalized);
        return DocumentType.gd;
    }
  }

  String toJson() => name;

  @override
  String toString() => 'DocumentType.$name';

  /// This type's template: the one in use, else the bundled one (a type always has one or the other,
  /// except a type only an earlier pack knew).
  DraftTemplate? get template =>
      DraftTemplateCatalog.instance.template(name) ?? DraftTemplateCatalog.bundled.template(name);

  DraftTemplateCatalog get _catalog =>
      DraftTemplateCatalog.instance.has(name) ? DraftTemplateCatalog.instance : DraftTemplateCatalog.bundled;

  String get titleBn => template?.titleBn ?? name;
  String get titleEn => template?.titleEn ?? name;
  String get category => template?.category ?? 'admin';
  String get categoryLabelBn => template?.categoryLabelBn ?? '';
  String get categoryLabelEn => template?.categoryLabelEn ?? '';
  String get recipientDefaultBn => template?.recipientDefaultBn ?? '';
  String get recipientDefaultEn => template?.recipientDefaultEn ?? '';
  String get shortDescBn => template?.shortDescBn ?? '';
  String get shortDescEn => template?.shortDescEn ?? '';

  /// The one-line description of this draft where an answer offers it.
  String get offerBn => template?.offerBn ?? shortDescBn;
  String get offerEn => template?.offerEn ?? shortDescEn;

  /// Library tabs (police, labour_consumer, identity, land, court, notice) and icon key, from the template.
  List<String> get groups => template?.groups ?? const [];
  String get iconKey => template?.icon ?? 'document';

  /// Provision ids of the corpus the template is built on.
  List<String> get legalBasis => template?.legalBasis ?? const [];

  bool get isCourtPetition => category == 'court';

  /// The form fields in the template's order.
  List<DraftFieldSpec> get fields => _catalog.fieldsOf(name);

  /// The active form fields for [values], in order (hides conditional fields that do not apply).
  List<DraftFieldSpec> activeFields([Map<String, String> values = const {}]) =>
      _catalog.activeFieldsOf(name, values);

  List<String> get requiredFieldKeys => [
        for (final f in fields)
          if (f.required) f.key,
      ];

  /// Whether the draft has a "recipient" field (a notice is addressed to the respondent instead).
  bool get hasRecipientField => template?.hasField('recipient') ?? true;
}

enum DraftStatus {
  inProgress,
  reviewed;

  static DraftStatus fromString(String? val) {
    switch (val) {
      case 'reviewed':
        return DraftStatus.reviewed;
      case 'inProgress':
      case 'incomplete':
      default:
        return DraftStatus.inProgress;
    }
  }
}


class DraftDocument {
  /// Version of the templates in use (src/data/drafts/templates.json, or the law pack's copy).
  static String get templatesVersion => DraftTemplateCatalog.instance.templatesVersion;

  /// Every field any template has, with its Bangla label.
  static Map<String, String> get draftFieldLabels => {
        for (final e in DraftTemplateCatalog.instance.fields.entries) e.key: e.value.bn,
      };


  final String id;
  final String templateId;
  final String templateVersion;
  final DocumentType type;
  final List<Fact> facts;
  final String recipient;
  final List<String> paragraphs;
  final List<String> unresolvedPlaceholders;
  final String reviewStatus;
  final String sourcePackVersion;
  final String exportStatus;

  final String? _title;
  final String? _subject;
  final String? _body;
  final String? _applicantName;
  final String? _applicantPhone;
  final String? _applicantAddress;
  final String? _officeName;
  final DraftStatus? _status;

  const DraftDocument({
    required this.id,
    this.templateId = '',
    this.templateVersion = '2.0.0',
    required this.type,
    this.facts = const [],
    required this.recipient,
    this.paragraphs = const [],
    this.unresolvedPlaceholders = const [],
    this.reviewStatus = 'incomplete',
    this.sourcePackVersion = 'bd-pilot-2026-11-03.2',
    this.exportStatus = 'never_exported',
    String? title,
    String? subject,
    String? body,
    String? applicantName,
    String? applicantPhone,
    String? applicantAddress,
    String? officeName,
    DraftStatus? status,
  })  : _title = title,
        _subject = subject,
        _body = body,
        _applicantName = applicantName,
        _applicantPhone = applicantPhone,
        _applicantAddress = applicantAddress,
        _officeName = officeName,
        _status = status;

  String get title => _title ?? type.titleBn;
  String get subject =>
      _subject ?? (paragraphs.isNotEmpty ? paragraphs.first : type.titleBn);
  String get body => _body ?? paragraphs.join('\n\n');
  String get applicantName =>
      _applicantName ??
      facts
          .where((f) => f.id == 'name' || f.id == 'applicant_name')
          .firstOrNull
          ?.value
          ?.toString() ??
      '';
  String get applicantPhone =>
      _applicantPhone ??
      facts
          .where((f) => f.id == 'contact' || f.id == 'applicant_phone')
          .firstOrNull
          ?.value
          ?.toString() ??
      '';
  String get applicantAddress =>
      _applicantAddress ??
      facts
          .where((f) => f.id == 'address' || f.id == 'applicant_address')
          .firstOrNull
          ?.value
          ?.toString() ??
      '';
  String get officeName => _officeName ?? recipient;
  DraftStatus get status =>
      _status ??
      (reviewStatus == 'reviewed'
          ? DraftStatus.reviewed
          : DraftStatus.inProgress);

  bool get isReadyToExport =>
      unresolvedPlaceholders.isEmpty && reviewStatus == 'reviewed';

  DraftDocument copyWith({
    String? id,
    String? templateId,
    String? templateVersion,
    DocumentType? type,
    List<Fact>? facts,
    String? recipient,
    List<String>? paragraphs,
    List<String>? unresolvedPlaceholders,
    String? reviewStatus,
    String? sourcePackVersion,
    String? exportStatus,
    String? title,
    String? subject,
    String? body,
    String? applicantName,
    String? applicantPhone,
    String? applicantAddress,
    String? officeName,
    DraftStatus? status,
  }) {
    return DraftDocument(
      id: id ?? this.id,
      templateId: templateId ?? this.templateId,
      templateVersion: templateVersion ?? this.templateVersion,
      type: type ?? this.type,
      facts: facts ?? this.facts,
      recipient: recipient ?? this.recipient,
      paragraphs: paragraphs ?? this.paragraphs,
      unresolvedPlaceholders:
          unresolvedPlaceholders ?? this.unresolvedPlaceholders,
      reviewStatus: reviewStatus ?? this.reviewStatus,
      sourcePackVersion: sourcePackVersion ?? this.sourcePackVersion,
      exportStatus: exportStatus ?? this.exportStatus,
      title: title ?? _title,
      subject: subject ?? _subject,
      body: body ?? _body,
      applicantName: applicantName ?? _applicantName,
      applicantPhone: applicantPhone ?? _applicantPhone,
      applicantAddress: applicantAddress ?? _applicantAddress,
      officeName: officeName ?? _officeName,
      status: status ?? _status,
    );
  }

  factory DraftDocument.fromJson(Map<String, dynamic> json) {
    final rawFacts = json['facts'];
    List<Fact> parsedFacts = [];
    if (rawFacts is Map && rawFacts['fields'] is List) {
      parsedFacts = (rawFacts['fields'] as List)
          .map((e) => Fact.fromJson(e as Map<String, dynamic>))
          .toList();
    } else if (rawFacts is List) {
      parsedFacts = rawFacts
          .map((e) => Fact.fromJson(e as Map<String, dynamic>))
          .toList();
    }

    return DraftDocument(
      id: json['id'] as String? ?? '',
      templateId: json['templateId'] as String? ?? '',
      templateVersion: json['templateVersion'] as String? ?? '2.0.0',
      type: DocumentType.fromString(json['type'] as String?),
      facts: parsedFacts,
      recipient: json['recipient'] as String? ?? '',
      paragraphs: (json['paragraphs'] as List<dynamic>?)
              ?.map((e) => e.toString())
              .toList() ??
          const [],
      unresolvedPlaceholders: (json['unresolvedPlaceholders'] as List<dynamic>?)
              ?.map((e) => e.toString())
              .toList() ??
          const [],
      reviewStatus: json['reviewStatus'] as String? ?? 'incomplete',
      sourcePackVersion: json['sourcePackVersion'] as String? ?? '',
      exportStatus: json['exportStatus'] as String? ?? 'never_exported',
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'templateId': templateId,
        'templateVersion': templateVersion,
        'type': type.toJson(),
        'facts': {
          'fields': facts.map((e) => e.toJson()).toList(),
        },
        'recipient': recipient,
        'paragraphs': paragraphs,
        'unresolvedPlaceholders': unresolvedPlaceholders,
        'reviewStatus': reviewStatus,
        'sourcePackVersion': sourcePackVersion,
        'exportStatus': exportStatus,
      };



  // =========================================================================
  // DRAFT TEXT: rendered from the type's template (DraftTemplateCatalog)
  // =========================================================================

  /// The values the template sees: [factsMap], with the recipient defaulted to the template's usual
  /// office (the citizen edits it; it is never left as a placeholder in the app) and, for a notice
  /// addressed to the respondent, an older draft's recipient carried over as the respondent.
  static Map<String, String> _values(DocumentType type, Map<String, String>? factsMap, String? recipientOverride) {
    final values = Map<String, String>.from(factsMap ?? const {});
    bool given(String? v) => v != null && v.trim().isNotEmpty && !v.trim().startsWith('[');
    final override = recipientOverride?.trim();
    if (type.hasRecipientField) {
      if (given(override)) {
        values['recipient'] = override!;
      } else if (!given(values['recipient']) && type.recipientDefaultBn.isNotEmpty) {
        values['recipient'] = type.recipientDefaultBn;
      }
    } else {
      final old = given(override) ? override : values['recipient'];
      if (!given(values['respondent']) && given(old) && old!.trim() != type.recipientDefaultBn) {
        values['respondent'] = old.trim();
      }
    }
    return values;
  }

  /// The paragraphs of a [type] draft built from [factsMap]. Field keys still shown as "[… লিখুন]" go into
  /// [unresolvedCollector]; a draft with any cannot be exported.
  static List<String> getTemplateParagraphs(
    DocumentType type, {
    Map<String, String>? factsMap,
    String? recipientOverride,
    List<String>? unresolvedCollector,
  }) {
    final catalog = DraftTemplateCatalog.instance.has(type.name)
        ? DraftTemplateCatalog.instance
        : DraftTemplateCatalog.bundled;
    if (!catalog.has(type.name)) {
      // A type only an earlier law pack had: its saved text stays as it was; nothing new can be built.
      unresolvedCollector?.add('template');
      return const [];
    }
    final out = catalog.render(type.name, _values(type, factsMap, recipientOverride));
    unresolvedCollector?.addAll(out.unresolved);
    return out.paragraphs;
  }

  /// Returns the complete assembled Bengali legal plain text of the document.
  static String getTemplateText(
    DocumentType type, {
    Map<String, String>? factsMap,
    String? recipientOverride,
  }) {
    return getTemplateParagraphs(
      type,
      factsMap: factsMap,
      recipientOverride: recipientOverride,
    ).join('\n\n');
  }

  /// The draft's subject: the text of its "বিষয়:" paragraph (য় may be stored precomposed or as য + nukta),
  /// or the template title when there is none.
  static String subjectOf(DocumentType type, List<String> paragraphs) {
    final subjectLine = RegExp('^বিষ(?:\u09DF|\u09AF\u09BC)\\s*[:ঃ]\\s*');
    for (final p in paragraphs) {
      final t = p.trim();
      final m = subjectLine.firstMatch(t);
      if (m != null && t.length > m.end) return t.substring(m.end).trim();
    }
    return type.titleBn;
  }

  /// The person or office the draft is addressed to.
  static String recipientOf(DocumentType type, Map<String, String> values) {
    final key = type.hasRecipientField ? 'recipient' : 'respondent';
    final v = values[key]?.trim();
    return (v != null && v.isNotEmpty && !v.startsWith('[')) ? v : type.recipientDefaultBn;
  }

  /// Creates a ready-to-use DraftDocument instance with pre-populated paragraphs and facts.
  static DraftDocument createDefault({
    required DocumentType type,
    List<Fact>? facts,
    String? id,
    String? recipientOverride,
  }) {
    final unresolved = <String>[];
    final factsList = facts ?? const [];
    final factsMap = <String, String>{};
    for (final f in factsList) {
      if (f.value != null) {
        factsMap[f.fieldId] = f.value.toString();
      }
    }

    final paragraphs = getTemplateParagraphs(
      type,
      factsMap: factsMap,
      recipientOverride: recipientOverride,
      unresolvedCollector: unresolved,
    );

    return DraftDocument(
      id: id ?? DateTime.now().millisecondsSinceEpoch.toString(),
      templateId: '${type.name}-application-v3',
      templateVersion: templatesVersion,
      type: type,
      facts: factsList,
      recipient: recipientOf(type, _values(type, factsMap, recipientOverride)),
      paragraphs: paragraphs,
      unresolvedPlaceholders: unresolved,
      reviewStatus: unresolved.isEmpty ? 'needs_review' : 'incomplete',
      sourcePackVersion: 'bd-pilot-2026-11-03.2',
      exportStatus: 'never_exported',
    );
  }
}
