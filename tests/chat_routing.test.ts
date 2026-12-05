import { describe, it, expect } from 'vitest';
import { isGeneralOrIrrelevantQuery } from '../src/lib/followup';
import { findConversationalLegalClaim } from '../src/lib/meta';

describe('legal problems never go to small talk', () => {
  it.each([
    'I got food poisoning at a restaurant, what can I do?',
    'রেস্টুরেন্টে খেয়ে অসুস্থ হয়ে পড়েছি',
    'restaurant er khabar kheye osustho, ki korbo?',
    'my phone game got hacked and they took money',
    'the hotel charged me double, can I complain?',
    'কোচিং সেন্টার টাকা নিয়ে ঠকিয়েছে',
  ])('%s', (q) => {
    expect(isGeneralOrIrrelevantQuery(q)).toBe(false);
  });

  it.each([
    'how to bake a chocolate cake in oven with butter',
    'best biryani recipe',
    'tell me a funny joke',
    'who won the football match',
    'কেক বানানোর সহজ রেসিপি কি',
  ])('small talk stays small talk: %s', (q) => {
    expect(isGeneralOrIrrelevantQuery(q)).toBe(true);
  });
});

describe('small-talk answers carry no legal claims', () => {
  it.each([
    'Under Section 42 of the Consumer Act you can claim a refund.',
    'This is punishable with imprisonment.',
    'The Safe Food Act, 2013 covers this.',
    'দণ্ডবিধির ৩৮০ ধারা অনুযায়ী এটি অপরাধ।',
    'এর শাস্তি জরিমানা।',
  ])('rejects: %s', (a) => {
    expect(findConversationalLegalClaim(a)).not.toBeNull();
  });

  it.each([
    'Mix the butter and sugar, then bake for 30 minutes. If you ever have a legal question, just ask!',
    'Haha, here is one: why did the tomato blush? It saw the salad dressing!',
    'রান্নার জন্য প্রথমে পেঁয়াজ ভেজে নিন। কোনো আইনি প্রশ্ন থাকলে জানাবেন।',
  ])('allows: %s', (a) => {
    expect(findConversationalLegalClaim(a)).toBeNull();
  });
});
