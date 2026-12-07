import { describe, expect, it } from 'vitest';
import { retrieve } from '../src/lib/retrieval';
import { lexiconTerms } from '../src/lib/queryLexicon';

// Citizen round 3 (2026-12-07): "amar malik 7 mash er tk dey nai" got rent, dowry and e-commerce sections and the
// model said no law applied, because the question has no "beton" and "malik" also means a landlord.
describe('Banglish unpaid wages without the word beton', () => {
  const wageQuestions = [
    'amar malik 7 mash er tk dey nai',
    'malik 2 mash dhore tk dicche nah',
    'company 3 month er salary dey nai',
    'boss 2 mash taka dicche na',
  ];
  for (const q of wageQuestions) {
    it(`finds the Labour Act wage sections: ${q}`, () => {
      expect(lexiconTerms(q)).toContain('labour act 123');
      const ids = retrieve(q, 3).map((m) => m.provision.id);
      expect(ids.some((id) => id.startsWith('labour-'))).toBe(true);
    });
  }

  it('a rent question with "malik" stays a tenancy question', () => {
    for (const q of ['bari malik advance er tk dicche na', 'bariwala 2 mash er bhara chay']) {
      expect(lexiconTerms(q)).not.toContain('labour act 123');
    }
  });
});
