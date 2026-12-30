import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

enum PaperFrom { camera, gallery }

/// Why there is no photo: 'type' (not a picture), 'size', 'open' or 'no_app'.
class PaperPhotoException implements Exception {
  final String code;
  const PaperPhotoException(this.code);
  @override
  String toString() => 'PaperPhotoException($code)';
}

/// One photo of a paper, from the phone's own camera app or photo picker (android/.../PaperPhoto.kt). Neither needs
/// a permission. Replaced in tests.
class PaperCamera {
  static const _calls = MethodChannel('bd.mylaws.app/paper_photo');
  const PaperCamera();

  /// A new, smaller JPEG without the original's location and camera details. Null when the person went back.
  Future<Uint8List?> photo(PaperFrom from) async {
    try {
      return await _calls.invokeMethod<Uint8List>(from.name);
    } on PlatformException catch (e) {
      throw PaperPhotoException(e.code);
    } on MissingPluginException {
      throw const PaperPhotoException('no_app');
    }
  }
}

final paperCameraProvider = Provider<PaperCamera>((_) => const PaperCamera());
