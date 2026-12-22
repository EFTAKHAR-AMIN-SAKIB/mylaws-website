/**
 * scripts/lib/bijoyToUnicode.mjs: Bijoy (SutonnyMJ) text layer → Unicode Bangla.
 * Every pair below is a line from an official gazette PDF (pdftotext -raw) and what the rendered page shows.
 */
import { describe, it, expect } from 'vitest';
import { bijoyToUnicode, unmapped } from '../scripts/lib/bijoyToUnicode.mjs';

const same = (a: string, b: string) => expect(a.normalize('NFC')).toBe(b.normalize('NFC'));

describe('bijoyToUnicode', () => {
  it.each([
    // LGD, Union Parishad Model Regulations 2016, gazette p. 18349
    ['¯’vbxq miKvi, cjøx Dbœqb I mgevq gš¿Yvjq', 'স্থানীয় সরকার, পল্লী উন্নয়ন ও সমবায় মন্ত্রণালয়'],
    ['MYcÖRvZš¿x evsjv‡`k miKvi', 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার'],
    ['KZ…©cÿ KZ…©K cÖKvwkZ', 'কর্তৃপক্ষ কর্তৃক প্রকাশিত'],
    ['†mvgevi, wW‡m¤^i 19, 2016', 'সোমবার, ডিসেম্বর ১৯, ২০১৬'],
    ['1| mswÿß wk‡ivbvg I cÖ‡qvM|', '১। সংক্ষিপ্ত শিরোনাম ও প্রয়োগ।'],
    ['(K) cÖweavb cÖYqb bv Kiv ch©šÍ GB bgybv cÖweavbgvjv; Ges', '(ক) প্রবিধান প্রণয়ন না করা পর্যন্ত এই নমুনা প্রবিধানমালা; এবং'],
    ['ÔAcivaÕ A_© AvB‡bi cÂg Zdwm‡j ewY©Z', '‘অপরাধ’ অর্থ আইনের পঞ্চম তফসিলে বর্ণিত'],
    // vowel sign before ya-phala, candrabindu before aa, the ণ্ড and ু variants
    ['Rb¥-g„Zz¨', 'জন্ম-মৃত্যু'],
    ['nuvm-gyiwM', 'হাঁস-মুরগি'],
    ['Z_¨ fvÐvi', 'তথ্য ভাণ্ডার'],
    ['¸iæZ¡ Ges cyiæl', 'গুরুত্ব এবং পুরুষ'],
    // Birth and Death Registration Rules 2018, rule 9
    ['wbeÜK Rb¥ wbeÜb AvjvgZ', 'নিবন্ধক জন্ম নিবন্ধন আলামত'],
  ])('%s', (bijoy, unicode) => {
    same(bijoyToUnicode(bijoy), unicode);
  });

  it('keeps the precomposed ড় ঢ় য় the corpus uses', () => {
    const out = bijoyToUnicode('cÖ‡qvRbxq o p');
    expect(out).toContain('\u09DF');
    expect(out).toContain('\u09DC');
    expect(out).toContain('\u09DD');
    expect(out).not.toMatch(/\u09AF\u09BC|\u09A1\u09BC|\u09A2\u09BC/);
  });

  it('never leaves a doubled hasanta', () => {
    expect(bijoyToUnicode('b¤^i wbg¤œ')).not.toMatch(/্্/);
  });

  it('passes dashes and the dari-dash through', () => {
    same(bijoyToUnicode('MÖnY|—(1)'), 'গ্রহণ।—(১)');
  });

  it('reports code points it does not know', () => {
    expect(unmapped('¯’vbxq')).toEqual({});
    expect(Object.keys(unmapped('€abc'))).toEqual(['€']);
  });
});
