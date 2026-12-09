import { describe, expect, it } from 'vitest';
import { verifyImageMagicBytes } from './image';
import { scanFileForMalware } from './malware';

describe('image magic-byte and malware validation', () => {
  it('accepts valid PNG headers and rejects script payloads', () => {
    const validPng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    expect(verifyImageMagicBytes(validPng, 'image/png')).toBe(true);

    const fakePng = new TextEncoder().encode('<script>alert(1)</script>');
    expect(verifyImageMagicBytes(fakePng, 'image/png')).toBe(false);
  });

  it('rejects PE executables and EICAR signatures', async () => {
    const pe = new Uint8Array([0x4d, 0x5a, 0x90, 0x00]);
    expect((await scanFileForMalware(pe)).clean).toBe(false);

    const eicar = new TextEncoder().encode(
      'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*'
    );
    expect((await scanFileForMalware(eicar)).clean).toBe(false);
  });
});
