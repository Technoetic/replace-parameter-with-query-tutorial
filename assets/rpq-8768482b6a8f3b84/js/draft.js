import { read, write } from './session.js';

let unstored = false;
export const hasUnstoredDraft = () => unstored;
export function draft() {
  const input = read('call-draft');
  return typeof input === 'string' ? input.slice(0, 80) : '';
}
export function rememberDraft(text) {
  const stored = write('call-draft', text.slice(0, 80));
  unstored = !stored && Boolean(text);
}
export function validCall(input) {
  // One call only. Learner input is never evaluated or included in HTML.
  return typeof input === 'string' && /^\s*total\s*\(\s*booking\s*\)\s*;?\s*$/.test(input);
}
