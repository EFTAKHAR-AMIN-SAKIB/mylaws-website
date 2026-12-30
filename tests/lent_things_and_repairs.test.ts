import { describe, expect, it } from 'vitest';
import { planRetrieval } from '../src/lib/answerRetrieval';
import { detectInputLanguage } from '../src/lib/text';

const firstIds = async (q: string) => (await planRetrieval(q, [])).matches.map((m) => m.provision.id);

describe('a lent thing that is not given back', () => {
  for (const q of [
    'আমার বন্ধু আমার ল্যাপটপ নিয়ে আর ফেরত দিচ্ছে না',
    'আমার বন্ধু আমার বাইক নিয়ে আর ফেরত দিচ্ছে না',
    'my friend borrowed my laptop and will not return it',
    'bondhu amar camera niye ferot dey na',
  ]) {
    it(`leads with breach of trust: ${q}`, async () => {
      expect((await firstIds(q)).slice(0, 3)).toEqual(expect.arrayContaining(['penal-405', 'penal-406']));
    }, 20000);
  }

  it('lent money stays a debt question', async () => {
    expect((await firstIds('বন্ধু টাকা ধার নিয়ে ফেরত দিচ্ছে না'))[0]).toBe('contract-73');
  }, 20000);
});

for (const q of [
  'ভাড়া বাসায় ছাদ দিয়ে পানি পড়ে, বাড়িওয়ালা মেরামত করে না',
  'bariwala basa merammot kore na',
  'bari wala basa meramot kore na pani pore',
  'landlord does not repair the roof',
]) {
  it(`a landlord who does not repair finds section 21: ${q}`, async () => {
    expect((await firstIds(q)).slice(0, 5)).toContain('premises-rent-21');
  }, 20000);
}

it('Banglish is Bangla even when the app is set to English', () => {
  for (const q of ['protibeshir kukur kamor diyeche', 'pasher basay sound box bajay', 'passport office e ghush chay']) {
    expect(detectInputLanguage(q, 'en'), q).toBe('bn');
  }
  for (const q of ['house rent', 'my niece needs a deed', 'he will achieve more']) {
    expect(detectInputLanguage(q, 'en'), q).toBe('en');
  }
});
