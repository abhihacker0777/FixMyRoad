import { describe, expect, it } from 'vitest';
import { isAdminRole, isStaffRole } from './supabase/authorization';

describe('role authorization helpers', () => {
  it('distinguishes citizen, officer, and admin permissions', () => {
    expect(isStaffRole('CITIZEN')).toBe(false);
    expect(isStaffRole('OFFICER')).toBe(true);
    expect(isStaffRole('ADMIN')).toBe(true);
    expect(isStaffRole('SUPER_ADMIN')).toBe(true);

    expect(isAdminRole('OFFICER')).toBe(false);
    expect(isAdminRole('ADMIN')).toBe(true);
    expect(isAdminRole('SUPER_ADMIN')).toBe(true);
  });
});
