import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/core/services/offline_llm/grounded_offline_composer.dart';

class _FakeRuntime implements LocalLlmRuntime {
  final String reply;
  _FakeRuntime(this.reply);
  @override
  bool get isReady => true;
  @override
  Future<String> generate({
    required String systemPrompt,
    required String userPrompt,
    int maxTokens = 380,
    double temperature = 0.2,
  }) async =>
      reply;
}

const _wage = GroundingSource(
  id: 'labour-123',
  actAndSection: 'বাংলাদেশ শ্রম আইন, ২০০৬ — ধারা ১২৩',
  title: 'মজুরি পরিশোধের সময়',
  plainExplanation: 'মজুরি মেয়াদের পরবর্তী ৭ কার্যদিবসের মধ্যে মালিককে মজুরি পরিশোধ করতে হবে।',
);

void main() {
  test('accepts a warm answer whose numbers all come from the source', () async {
    final c = GroundedOfflineComposer(
      runtime: _FakeRuntime(
          'বেতন না পাওয়ায় আপনি খুব চাপে আছেন, বুঝতে পারছি। শ্রম আইনের ধারা 123 বলছে, মজুরি মেয়াদ শেষ হওয়ার 7 কার্যদিবসের মধ্যে বেতন দিতে হবে। দরকার হলে 16699 নম্বরে বিনামূল্যে আইনি সহায়তা নিন।'),
    );
    final out = await c.compose(question: 'বেতন পাচ্ছি না', isBangla: true, sources: const [_wage]);
    expect(out, isNotNull);
  });

  test('discards an answer with an invented deadline', () async {
    final c = GroundedOfflineComposer(
      runtime: _FakeRuntime('আপনার মালিককে ধারা 123 অনুযায়ী 3 দিনের মধ্যে বেতন দিতে হবে, না দিলে 50000 টাকা জরিমানা হবে।'),
    );
    final out = await c.compose(question: 'বেতন পাচ্ছি না', isBangla: true, sources: const [_wage]);
    expect(out, isNull);
  });

  test('discards wrong-script output', () async {
    final c = GroundedOfflineComposer(
      runtime: _FakeRuntime('Your employer must pay within 7 working days under Section 123 of the Labour Act.'),
    );
    final out = await c.compose(question: 'বেতন পাচ্ছি না', isBangla: true, sources: const [_wage]);
    expect(out, isNull);
  });
}
