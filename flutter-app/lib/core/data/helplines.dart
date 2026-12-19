import 'package:flutter/material.dart';

/// Government helplines shown in the app. 16699, 16357 and 16121 were read on each office's own website
/// ([source]) on [checkedOn]; check there again before changing one. 999 is the national emergency number.
/// Opening hours are stated only where the office states them (16699 does not).
class Helpline {
  final String number;
  final String nameBn;
  final String nameEn;
  final String helpsBn;
  final String helpsEn;
  final IconData icon;
  final bool isEmergency;
  final String? source;

  const Helpline({
    required this.number,
    required this.nameBn,
    required this.nameEn,
    required this.helpsBn,
    required this.helpsEn,
    required this.icon,
    this.source,
    this.isEmergency = false,
  });

  String name(bool isBangla) => isBangla ? nameBn : nameEn;
  String helps(bool isBangla) => isBangla ? helpsBn : helpsEn;
}

class Helplines {
  static const String checkedOn = '2026-12-15';

  static const Helpline emergency = Helpline(
    number: '999',
    nameBn: 'জাতীয় জরুরি সেবা',
    nameEn: 'National emergency service',
    helpsBn: 'পুলিশ, অ্যাম্বুলেন্স ও ফায়ার সার্ভিস',
    helpsEn: 'Police, ambulance and fire service',
    icon: Icons.emergency_outlined,
    isEmergency: true,
  );

  static const Helpline legalAid = Helpline(
    number: '16699',
    nameBn: 'সরকারি আইনি সহায়তা',
    nameEn: 'Government legal aid',
    helpsBn: 'বিনা খরচে আইনি পরামর্শ, টোল ফ্রি',
    helpsEn: 'Free legal advice, toll-free',
    icon: Icons.balance_outlined,
    source: 'https://nlaso.gov.bd',
  );

  static const Helpline consumer = Helpline(
    number: '16121',
    nameBn: 'ভোক্তা অধিকার সংরক্ষণ অধিদপ্তর',
    nameEn: 'Consumer rights directorate (DNCRP)',
    helpsBn: 'পণ্য বা সেবায় প্রতারণার অভিযোগ, ২৪ ঘণ্টা',
    helpsEn: 'Complaints about goods or services, 24 hours',
    icon: Icons.shopping_bag_outlined,
    source: 'https://dncrp.gov.bd',
  );

  static const Helpline labour = Helpline(
    number: '16357',
    nameBn: 'শ্রমিক হেল্পলাইন (DIFE)',
    nameEn: 'Workers\' helpline (DIFE)',
    helpsBn: 'বকেয়া বেতন ও কর্মস্থলের সমস্যা, টোল ফ্রি, ২৪ ঘণ্টা',
    helpsEn: 'Unpaid wages and workplace problems, toll-free, 24 hours',
    icon: Icons.engineering_outlined,
    source: 'https://dife.gov.bd',
  );

  static const List<Helpline> all = [emergency, legalAid, labour, consumer];
}
