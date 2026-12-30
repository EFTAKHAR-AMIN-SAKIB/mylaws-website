import 'dart:async';
import 'dart:io';
import 'dart:isolate';

import 'package:crypto/crypto.dart';
import 'package:http/http.dart' as http;
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';

import '../../config/voice_packs.dart';

enum VoicePackProblem { network, storage, damaged }

class VoicePackException implements Exception {
  final VoicePackProblem problem;
  const VoicePackException(this.problem);
}

/// Downloads the speech files and unpacks them. A stopped download goes on from where it was.
class VoicePackStore {
  final List<VoiceFile> files;
  final Future<Directory> Function() _folder;
  final http.Client Function() _client;

  VoicePackStore({this.files = VoicePacks.all, Future<Directory> Function()? folder, http.Client Function()? client})
      : _folder = folder ?? _appFolder,
        _client = client ?? http.Client.new;

  static Future<Directory> _appFolder() async =>
      Directory(p.join((await getApplicationSupportDirectory()).path, 'voice_packs'));

  Future<String> pathOf(VoiceFile f) async => p.join((await _folder()).path, f.name);

  /// A file gets its real name only after its hash was right, so the name and size are enough here.
  Future<bool> has(VoiceFile f) async {
    final file = File(await pathOf(f));
    return await file.exists() && await file.length() == f.unpackedBytes;
  }

  Future<bool> get ready async {
    for (final f in files) {
      if (!await has(f)) return false;
    }
    return true;
  }

  /// [onProgress]: 0 to 1 over all files. [onFile]: a file is ready to use.
  Future<void> download({required void Function(double) onProgress, void Function(VoiceFile)? onFile}) async {
    final folder = await _folder();
    final total = files.fold(0, (sum, f) => sum + f.downloadBytes);
    var before = 0;
    final client = _client();
    try {
      await folder.create(recursive: true);
      for (final f in files) {
        if (!await has(f)) {
          await _fetch(client, f, folder, (bytes) => onProgress((before + bytes) / total));
          await _unpack(f, folder);
        }
        before += f.downloadBytes;
        onProgress(before / total);
        onFile?.call(f);
      }
    } on FileSystemException {
      throw const VoicePackException(VoicePackProblem.storage);
    } on http.ClientException {
      throw const VoicePackException(VoicePackProblem.network);
    } on IOException {
      throw const VoicePackException(VoicePackProblem.network);
    } on TimeoutException {
      throw const VoicePackException(VoicePackProblem.network);
    } finally {
      client.close();
    }
  }

  File _part(VoiceFile f, Directory folder) => File(p.join(folder.path, '${f.name}.gz.part'));

  Future<void> _fetch(http.Client client, VoiceFile f, Directory folder, void Function(int) onBytes) async {
    final part = _part(f, folder);
    var have = await part.exists() ? await part.length() : 0;
    if (have > f.downloadBytes) {
      await part.delete();
      have = 0;
    }
    if (have == f.downloadBytes) return;
    final request = http.Request('GET', Uri.parse(f.url));
    if (have > 0) request.headers['Range'] = 'bytes=$have-';
    final response = await client.send(request).timeout(const Duration(seconds: 30));
    if (response.statusCode != 200 && response.statusCode != 206) {
      throw const VoicePackException(VoicePackProblem.network);
    }
    // 200: the server sends the whole file again.
    if (response.statusCode == 200) have = 0;
    final sink = part.openWrite(mode: have > 0 ? FileMode.append : FileMode.write);
    try {
      await for (final chunk in response.stream.timeout(const Duration(seconds: 30))) {
        sink.add(chunk);
        have += chunk.length;
        onBytes(have);
      }
      await sink.flush();
    } finally {
      await sink.close();
    }
    if (have != f.downloadBytes) throw const VoicePackException(VoicePackProblem.network);
  }

  Future<void> _unpack(VoiceFile f, Directory folder) async {
    final part = _part(f, folder).path;
    final done = p.join(folder.path, f.name);
    final wanted = f.sha256;
    final size = f.unpackedBytes;
    final good = await Isolate.run(() async {
      if ('${await sha256.bind(File(part).openRead()).first}' != wanted) return false;
      final fresh = File('$done.new');
      await File(part).openRead().transform(gzip.decoder).pipe(fresh.openWrite());
      if (await fresh.length() != size) return false;
      await fresh.rename(done);
      return true;
    });
    await File(part).delete();
    if (!good) throw const VoicePackException(VoicePackProblem.damaged);
  }
}
