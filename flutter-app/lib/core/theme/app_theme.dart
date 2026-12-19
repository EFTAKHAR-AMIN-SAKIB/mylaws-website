import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'app_colors.dart';
import 'theme_extension.dart';

/// The fonts are bundled (pubspec.yaml), so every screen looks the same offline from the first launch and
/// nothing is fetched from a font server.
class AppTheme {
  static const List<String> fontFallbacks = [
    'AnekBangla',
    'Hind',
    'NotoSansBengali',
    'sans-serif',
  ];

  static TextStyle _anek({
    required double fontSize,
    required FontWeight fontWeight,
    required double height,
    Color? color,
  }) {
    return TextStyle(
      fontFamily: 'AnekBangla',
      fontFamilyFallback: fontFallbacks,
      fontSize: fontSize,
      fontWeight: fontWeight,
      height: height,
      letterSpacing: 0, // Material's default tracking pulls Bangla conjuncts and vowel signs apart
      color: color,
    );
  }

  static TextStyle _hind({
    required double fontSize,
    required FontWeight fontWeight,
    required double height,
    Color? color,
  }) {
    return TextStyle(
      fontFamily: 'Hind',
      fontFamilyFallback: fontFallbacks,
      fontSize: fontSize,
      fontWeight: fontWeight,
      height: height,
      letterSpacing: 0, // Material's default tracking pulls Bangla conjuncts and vowel signs apart
      color: color,
    );
  }

  static TextStyle getDisplayStyle({
    required bool isDark,
    required bool isBangla,
  }) {
    return _anek(
      fontSize: isBangla ? 30 : 32,
      fontWeight: FontWeight.w600,
      height: 1.35,
      color: isDark ? AppColors.darkText : AppColors.lightText,
    );
  }

  static TextStyle getHeadlineStyle({
    required bool isDark,
    required bool isBangla,
  }) {
    return _anek(
      fontSize: isBangla ? 22 : 24,
      fontWeight: FontWeight.w600,
      height: 1.4,
      color: isDark ? AppColors.darkText : AppColors.lightText,
    );
  }

  static TextStyle getTitleStyle({
    required bool isDark,
    required bool isBangla,
  }) {
    return _anek(
      fontSize: isBangla ? 17 : 16,
      fontWeight: FontWeight.w600,
      height: 1.4,
      color: isDark ? AppColors.darkText : AppColors.lightText,
    );
  }

  static TextStyle getBodyLargeStyle({
    required bool isDark,
    required bool isBangla,
  }) {
    return _hind(
      fontSize: isBangla ? 17 : 16,
      fontWeight: FontWeight.w400,
      height:
          1.6, // Adequate line height to prevent vowel sign (matra) collisions
      color: isDark ? AppColors.darkText : AppColors.lightText,
    );
  }

  static TextStyle getBodyMediumStyle({
    required bool isDark,
    required bool isBangla,
  }) {
    return _hind(
      fontSize: isBangla ? 16 : 15,
      fontWeight: FontWeight.w400,
      height: 1.6, // Adequate line height
      color: isDark ? AppColors.darkText : AppColors.lightText,
    );
  }

  static TextStyle getBodySmallStyle({
    required bool isDark,
    required bool isBangla,
  }) {
    return _hind(
      fontSize: isBangla ? 14 : 13,
      fontWeight: FontWeight.w400,
      height: 1.6, // Adequate line height
      color:
          isDark ? AppColors.darkSecondaryText : AppColors.lightSecondaryText,
    );
  }

  static TextStyle getLabelStyle({
    required bool isDark,
    required bool isBangla,
  }) {
    return _hind(
      fontSize: isBangla ? 13 : 12,
      fontWeight: FontWeight.w600,
      height: 1.5,
      color: isDark ? AppColors.darkPrimary : AppColors.lightPrimary,
    );
  }

  static TextTheme _buildTextTheme(bool isDark) {
    final text = isDark ? AppColors.darkText : AppColors.lightText;
    final secondary =
        isDark ? AppColors.darkSecondaryText : AppColors.lightSecondaryText;

    return TextTheme(
      displayLarge: _anek(
        fontSize: 34,
        fontWeight: FontWeight.w700,
        height: 1.3,
        color: text,
      ),
      displayMedium: _anek(
        fontSize: 28,
        fontWeight: FontWeight.w600,
        height: 1.35,
        color: text,
      ),
      displaySmall: _anek(
        fontSize: 24,
        fontWeight: FontWeight.w600,
        height: 1.35,
        color: text,
      ),
      headlineLarge: _anek(
        fontSize: 22,
        fontWeight: FontWeight.w600,
        height: 1.4,
        color: text,
      ),
      headlineMedium: _anek(
        fontSize: 20,
        fontWeight: FontWeight.w600,
        height: 1.4,
        color: text,
      ),
      headlineSmall: _anek(
        fontSize: 18,
        fontWeight: FontWeight.w600,
        height: 1.4,
        color: text,
      ),
      titleLarge: _anek(
        fontSize: 17,
        fontWeight: FontWeight.w600,
        height: 1.4,
        color: text,
      ),
      titleMedium: _anek(
        fontSize: 15,
        fontWeight: FontWeight.w600,
        height: 1.4,
        color: text,
      ),
      titleSmall: _anek(
        fontSize: 13,
        fontWeight: FontWeight.w600,
        height: 1.4,
        color: text,
      ),
      bodyLarge: _hind(
        fontSize: 16,
        fontWeight: FontWeight.w400,
        height: 1.6, // Matra collision prevention
        color: text,
      ),
      bodyMedium: _hind(
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.6, // Matra collision prevention
        color: text,
      ),
      bodySmall: _hind(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.6, // Matra collision prevention
        color: secondary,
      ),
      labelLarge: _hind(
        fontSize: 14,
        fontWeight: FontWeight.w600,
        height: 1.5,
        color: text,
      ),
      labelMedium: _hind(
        fontSize: 12,
        fontWeight: FontWeight.w600,
        height: 1.5,
        color: secondary,
      ),
      labelSmall: _hind(
        fontSize: 11,
        fontWeight: FontWeight.w600,
        height: 1.5,
        color: secondary,
      ),
    );
  }

  static ThemeData get lightTheme => _build(isDark: false);
  static ThemeData get darkTheme => _build(isDark: true);

  static ThemeData _build({required bool isDark}) {
    final scheme = isDark ? AppColors.darkScheme : AppColors.lightScheme;
    final background =
        isDark ? AppColors.darkBackground : AppColors.lightBackground;
    final surface = isDark ? AppColors.darkSurface : AppColors.lightSurface;
    final text = isDark ? AppColors.darkText : AppColors.lightText;
    final secondary =
        isDark ? AppColors.darkSecondaryText : AppColors.lightSecondaryText;
    final primary = isDark ? AppColors.darkPrimary : AppColors.lightPrimary;
    final border = isDark ? AppColors.darkOutline : AppColors.subtleGridBorder;
    final error = isDark ? AppColors.darkError : AppColors.lightError;

    // One main action per screen: navy ink on paper, gold in the dark.
    final action = isDark ? AppColors.darkPrimary : AppColors.lightText;
    final onAction = isDark ? AppColors.darkOnPrimary : Colors.white;

    final buttonText =
        _hind(fontSize: 15, fontWeight: FontWeight.w600, height: 1.4);
    final buttonShape =
        RoundedRectangleBorder(borderRadius: BorderRadius.circular(12));
    final chipText =
        _hind(fontSize: 14, fontWeight: FontWeight.w500, height: 1.4);

    OutlineInputBorder inputBorder(Color color, [double width = 1]) =>
        OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: color, width: width),
        );

    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: background,
      textTheme: _buildTextTheme(isDark),
      appBarTheme: AppBarTheme(
        backgroundColor: background,
        foregroundColor: text,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
        systemOverlayStyle:
            isDark ? SystemUiOverlayStyle.light : SystemUiOverlayStyle.dark,
      ),
      cardTheme: CardThemeData(
        color: surface,
        elevation: 0,
        margin: EdgeInsets.zero,
        clipBehavior: Clip.antiAlias,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: BorderSide(color: border),
        ),
      ),
      dividerTheme: DividerThemeData(color: border, thickness: 1, space: 1),
      chipTheme: ChipThemeData(
        backgroundColor: surface,
        disabledColor: background,
        selectedColor: action,
        secondarySelectedColor: action,
        showCheckmark: false,
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
        // A selected chip is filled with [action], so its label and checkmark switch to [onAction].
        labelStyle: chipText.copyWith(
          color: WidgetStateColor.resolveWith((states) =>
              states.contains(WidgetState.selected) ? onAction : text),
        ),
        secondaryLabelStyle: chipText.copyWith(color: onAction),
        checkmarkColor: onAction,
        brightness: isDark ? Brightness.dark : Brightness.light,
        side: BorderSide(color: border),
        shape: const StadiumBorder(),
      ),
      floatingActionButtonTheme: FloatingActionButtonThemeData(
        backgroundColor: isDark ? AppColors.darkSurfaceElevated : surface,
        foregroundColor: primary,
        elevation: 2,
        focusElevation: 4,
        hoverElevation: 3,
        highlightElevation: 4,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
          side: BorderSide(color: border),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: surface,
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        hintStyle: _hind(
          fontSize: 15,
          fontWeight: FontWeight.w400,
          height: 1.5,
          color: secondary,
        ),
        border: inputBorder(scheme.outline),
        enabledBorder: inputBorder(scheme.outline),
        focusedBorder: inputBorder(primary, 2),
        errorBorder: inputBorder(error),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: action,
          foregroundColor: onAction,
          elevation: 0,
          minimumSize: const Size(48, 48),
          padding: const EdgeInsets.symmetric(horizontal: 20),
          shape: buttonShape,
          textStyle: buttonText,
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: action,
          foregroundColor: onAction,
          minimumSize: const Size(48, 48),
          padding: const EdgeInsets.symmetric(horizontal: 20),
          shape: buttonShape,
          textStyle: buttonText,
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: text,
          minimumSize: const Size(48, 48),
          side: BorderSide(color: scheme.outline),
          shape: buttonShape,
          textStyle: buttonText,
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: primary,
          minimumSize: const Size(48, 48),
          shape: buttonShape,
          textStyle: buttonText,
        ),
      ),
      segmentedButtonTheme: SegmentedButtonThemeData(
        style: ButtonStyle(
          minimumSize: const WidgetStatePropertyAll(Size(48, 48)),
          textStyle: WidgetStatePropertyAll(chipText),
          side: WidgetStatePropertyAll(BorderSide(color: scheme.outline)),
          shape: WidgetStatePropertyAll(buttonShape),
          backgroundColor: WidgetStateProperty.resolveWith((states) =>
              states.contains(WidgetState.selected) ? action : surface),
          foregroundColor: WidgetStateProperty.resolveWith((states) =>
              states.contains(WidgetState.selected) ? onAction : text),
        ),
      ),
      switchTheme: SwitchThemeData(
        thumbColor: WidgetStateProperty.resolveWith((states) =>
            states.contains(WidgetState.selected) ? onAction : scheme.outline),
        trackColor: WidgetStateProperty.resolveWith((states) =>
            states.contains(WidgetState.selected)
                ? action
                : scheme.surfaceContainerHighest),
        trackOutlineColor: WidgetStateProperty.resolveWith((states) =>
            states.contains(WidgetState.selected) ? action : scheme.outline),
      ),
      bottomSheetTheme: BottomSheetThemeData(
        backgroundColor: surface,
        surfaceTintColor: Colors.transparent,
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
        ),
      ),
      dialogTheme: DialogThemeData(
        backgroundColor: surface,
        surfaceTintColor: Colors.transparent,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      ),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor:
            isDark ? AppColors.darkSurfaceElevated : AppColors.lightText,
        contentTextStyle: _hind(
          fontSize: 14,
          fontWeight: FontWeight.w500,
          height: 1.5,
          color: isDark ? AppColors.darkText : Colors.white,
        ),
        shape: buttonShape,
      ),
      extensions: [
        AppThemeExtension(
          calloutAccent: primary,
          parchmentTint: isDark
              ? AppColors.darkSurfaceElevated
              : AppColors.lightPrimaryContainer,
          userBubble: isDark
              ? AppColors.darkSurfaceElevated
              : AppColors.lightPrimaryContainer,
          assistantBubble: surface,
          borderSubtle: border,
          surface: surface,
          onSurface: text,
          onSurfaceVariant: secondary,
          critical: error,
          onPrimary:
              isDark ? AppColors.darkOnPrimary : AppColors.lightOnPrimary,
          secondary: secondary,
          outlineVariant: border,
          surfaceContainerHigh:
              isDark ? AppColors.darkSurfaceElevated : surface,
          surfaceContainerLow: background,
          surfaceContainer: isDark
              ? AppColors.darkSurfaceElevated
              : AppColors.lightSurfaceVariant,
          surfaceContainerLowest: isDark ? background : surface,
          verified: isDark ? AppColors.darkVerified : AppColors.lightVerified,
        ),
      ],
    );
  }
}
