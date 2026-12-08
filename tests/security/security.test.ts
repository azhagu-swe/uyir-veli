import { describe, expect, it } from 'vitest';
import { isSafeHref } from '../../src/ui/screens/BookScreen.tsx';

describe('Security Guardrails', () => {
  it('isSafeHref allows https, http, mailto, and hash fragments while rejecting javascript/data/vbscript URIs', () => {
    expect(isSafeHref('https://tnau.ac.in')).toBe(true);
    expect(isSafeHref('http://example.com')).toBe(true);
    expect(isSafeHref('mailto:test@example.com')).toBe(true);
    expect(isSafeHref('#section-1')).toBe(true);

    expect(isSafeHref('javascript:alert(1)')).toBe(false);
    expect(isSafeHref('  JaVaScRiPt:alert(1)  ')).toBe(false);
    expect(isSafeHref('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHref('vbscript:msgbox(1)')).toBe(false);
  });
});
