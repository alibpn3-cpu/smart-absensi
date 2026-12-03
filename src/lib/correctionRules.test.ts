import { describe, it, expect } from 'vitest';
import { closeReasonFor, isOverdueRequest } from './correctionRules';
import { matchesEmployeeSearch } from './employeeSearch';

describe('pengajuan koreksi: tombol tutup', () => {
  const today = '2026-12-03';
  it('boleh ditutup jika pengajuan sudah expired (bulan sebelumnya)', () => {
    expect(closeReasonFor({ request_kind: 'missing', request_date: '2026-10-09' }, false, today)).toBe('expired');
    expect(closeReasonFor({ request_kind: 'correction', request_date: '2026-11-30' }, true, today)).toBe('expired');
  });
  it('boleh ditutup jika susulan tetapi tanggal itu sudah ada jam', () => {
    expect(closeReasonFor({ request_kind: 'missing', request_date: '2026-12-01' }, true, today)).toBe('already_recorded');
  });
  it('tidak boleh ditutup jika masih berlaku', () => {
    expect(closeReasonFor({ request_kind: 'missing', request_date: '2026-12-01' }, false, today)).toBeNull();
    // koreksi memang selalu punya jam di tanggal itu, jadi bukan alasan menutup
    expect(closeReasonFor({ request_kind: 'correction', request_date: '2026-12-01' }, true, today)).toBeNull();
  });
});

describe('pengajuan koreksi: pengingat site admin', () => {
  const now = new Date('2026-12-03T02:00:00Z').getTime();
  it('diingatkan jika menunggu lebih dari 1 hari', () => {
    expect(isOverdueRequest('2026-12-02T01:59:00Z', now)).toBe(true);
  });
  it('belum diingatkan jika belum 1 hari', () => {
    expect(isOverdueRequest('2026-12-02T02:30:00Z', now)).toBe(false);
  });
});

describe('pencarian employee', () => {
  const emp = { name: 'ADI BASUKI', uid: 'PHAS-2026021' };
  it('cocok dengan nama', () => expect(matchesEmployeeSearch(emp, 'basuki')).toBe(true));
  it('cocok dengan UID', () => expect(matchesEmployeeSearch(emp, 'phas-2026021')).toBe(true));
  it('tidak cocok jika bukan nama maupun UID', () => expect(matchesEmployeeSearch(emp, 'rudiono')).toBe(false));
});
