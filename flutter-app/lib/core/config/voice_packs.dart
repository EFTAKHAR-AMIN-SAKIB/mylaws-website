/// The speech files that voice typing in Chat downloads on first use, so the APK stays small.
///
/// TinyASR models (Apache-2.0) and Silero VAD (MIT), pinned to a Hugging Face commit and a SHA-256.
library;

class VoiceFile {
  /// Name on the phone, unpacked.
  final String name;
  final String url;

  /// Of the gzip file that is downloaded.
  final String sha256;
  final int downloadBytes;
  final int unpackedBytes;

  const VoiceFile(this.name, {required this.sha256, required this.downloadBytes, required this.unpackedBytes})
      : url = '$_base/$name.gz';

  static const _base = 'https://huggingface.co/TelegramMessenger/TinyASR/resolve/'
      '0b8ad96c026b90e3d47e20fa2b3d7b0c87a68239/models';
}

class VoicePacks {
  /// Bangla. It also writes the English words people mix in.
  static const bn = VoiceFile('bn.tzf',
      sha256: 'acf676cdf33b97072f83224a5af7af105f1a4d86d7e448b6a4afc5d387cba791',
      downloadBytes: 35834382,
      unpackedBytes: 40115488);

  /// The pack with the best English in TinyASR's benchmark; its other languages are not used.
  static const en = VoiceFile('en-ru-uk.tzf',
      sha256: '5215d4e6c90b9c119f1267862d83833ba5b6ea9c28c5df4ebefe4265e26f2f53',
      downloadBytes: 33400935,
      unpackedBytes: 38257705);

  /// Hears where speech starts and stops, for both languages.
  static const vad = VoiceFile('silero_vad.onnx',
      sha256: '4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13',
      downloadBytes: 1936861,
      unpackedBytes: 2204103);

  static const all = [vad, bn, en];
  static VoiceFile of(String lang) => lang == 'en' ? en : bn;

  /// Free space asked for before a download: the files, one of them packed as well, and some room.
  static const freeBytes = 200 * 1024 * 1024;
}
