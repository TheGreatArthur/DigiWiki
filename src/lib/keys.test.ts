import { shouldHandleKey } from './keys';

const el = (tagName: string, isContentEditable = false) => ({ tagName, isContentEditable }) as unknown as EventTarget;

describe('shouldHandleKey', () => {
  it('B2: Enter on a focused button is left to the button', () => {
    expect(shouldHandleKey('Enter', el('BUTTON'))).toBe(false);
    expect(shouldHandleKey('Enter', el('BODY'))).toBe(true);
  });

  it('B12: fields keep their keys and Backspace is never captured', () => {
    expect(shouldHandleKey('ArrowLeft', el('INPUT'))).toBe(false);
    expect(shouldHandleKey('q', el('DIV', true))).toBe(false);
    expect(shouldHandleKey('Backspace', el('BODY'))).toBe(false);
    expect(shouldHandleKey('E', el('BODY'))).toBe(true);
  });
});
