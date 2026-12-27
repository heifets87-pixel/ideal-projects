import { describe, expect, it } from 'vitest';
import { isSilentSignInFrame } from '../silentFrame';

function fakeWindow(opts: { inFrame: boolean; hash?: string; search?: string }) {
  const top = {};
  return {
    self: opts.inFrame ? {} : top,
    top,
    location: { hash: opts.hash ?? '', search: opts.search ?? '' },
  };
}

describe('isSilentSignInFrame', () => {
  it('is false for the normal app window, even with a sign-in answer', () => {
    expect(isSilentSignInFrame(fakeWindow({ inFrame: false, hash: '#code=abc&state=xyz' }))).toBe(false);
  });

  it('is true in a frame that carries a sign-in code', () => {
    expect(isSilentSignInFrame(fakeWindow({ inFrame: true, hash: '#code=abc&client_info=1&state=xyz' }))).toBe(true);
  });

  it('is true in a frame that carries a sign-in error', () => {
    expect(isSilentSignInFrame(fakeWindow({ inFrame: true, search: '?error=login_required&state=xyz' }))).toBe(true);
  });

  it('is false in a frame without a sign-in answer (for example a preview)', () => {
    expect(isSilentSignInFrame(fakeWindow({ inFrame: true }))).toBe(false);
    expect(isSilentSignInFrame(fakeWindow({ inFrame: true, hash: '#budget' }))).toBe(false);
  });

  it('treats a cross-origin frame as a frame', () => {
    const win = {
      self: {},
      get top(): unknown {
        throw new Error('cross-origin');
      },
      location: { hash: '#code=a&state=b', search: '' },
    };
    expect(isSilentSignInFrame(win)).toBe(true);
  });
});
