/**
 * True when this page was opened inside a hidden frame only to carry a
 * Microsoft sign-in answer (code or error) back to the sign-in library.
 * In that case the app itself must not start.
 */
export interface FrameInfo {
  self: unknown;
  top: unknown;
  location: { hash: string; search: string };
}

export function isSilentSignInFrame(win: FrameInfo): boolean {
  let inFrame: boolean;
  try {
    inFrame = win.self !== win.top;
  } catch {
    // Reading window.top across origins throws, which also means "in a frame".
    inFrame = true;
  }
  if (!inFrame) return false;
  const answer = `${win.location.hash || ''}&${(win.location.search || '').replace(/^\?/, '')}`;
  return /(^|[#&])(code|error)=/.test(answer) && /(^|[#&])state=/.test(answer);
}
