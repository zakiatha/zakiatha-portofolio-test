import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from '../data/portfolioData';
import {
  createInquiryRecord,
  filterAndSortProjects,
  hasContactErrors,
  resolveInitialTheme,
  toggleThemeValue,
  validateContactForm,
} from './portfolioLogic';

test('resolveInitialTheme defaults to dark mode when unset and respects stored light mode', () => {
  assert.equal(resolveInitialTheme(null), 'dark');
  assert.equal(resolveInitialTheme(undefined), 'dark');
  assert.equal(resolveInitialTheme('dark'), 'dark');
  assert.equal(resolveInitialTheme('light'), 'light');
  assert.equal(resolveInitialTheme('unexpected'), 'dark');
});

test('toggleThemeValue flips dark and light cleanly', () => {
  assert.equal(toggleThemeValue('dark'), 'light');
  assert.equal(toggleThemeValue('light'), 'dark');
});

test('filterAndSortProjects filters by category and search query across real GitHub repos & highlights', () => {
  const all = filterAndSortProjects(PROJECTS, 'Semua', '', 'newest');
  assert.equal(all.length, PROJECTS.length);

  const aiMonitor = filterAndSortProjects(PROJECTS, 'AI & Monitoring', '', 'newest');
  assert.equal(aiMonitor.length, 1);
  assert.equal(aiMonitor[0].id, 'moneta');

  const rustSearch = filterAndSortProjects(PROJECTS, 'Semua', 'rust', 'newest');
  assert.equal(rustSearch.length, 1);
  assert.equal(rustSearch[0].title, 'Zakiatha Store');

  const supabaseSearch = filterAndSortProjects(PROJECTS, 'Semua', 'supabase', 'newest');
  assert.equal(supabaseSearch.length, 2);

  const emptyResult = filterAndSortProjects(PROJECTS, 'Semua', 'tidak-ditemukan-xyz', 'newest');
  assert.equal(emptyResult.length, 0);
});

test('filterAndSortProjects sorts by impact and alphabetical title without mutating source', () => {
  const byImpact = filterAndSortProjects(PROJECTS, 'Semua', '', 'impact');
  assert.equal(byImpact[0].id, 'zakiatha-store');
  assert.ok(byImpact[0].impactScore >= byImpact[1].impactScore);

  const byTitle = filterAndSortProjects(PROJECTS, 'Semua', '', 'title');
  assert.equal(byTitle[0].title, 'Absensi Faiz');
  assert.equal(byTitle[byTitle.length - 1].title, 'Zakiatha Store');
});

test('validateContactForm rejects empty or malformed fields and accepts valid input', () => {
  const emptyErrors = validateContactForm({
    name: '',
    email: '',
    inquiryType: '',
    budget: '',
    message: '',
  });
  assert.equal(hasContactErrors(emptyErrors), true);
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.inquiryType);
  assert.ok(emptyErrors.message);

  const badEmailErrors = validateContactForm({
    name: 'Budi Santoso',
    email: 'budi-tidak-valid',
    inquiryType: 'Pengembangan Aplikasi Web & Produk Digital',
    budget: 'Skala UMKM / Personal (< Rp 10 jt)',
    message: 'Halo Zakiatha, kami ingin buat website katalog untuk usaha kopi di Jogja.',
  });
  assert.equal(hasContactErrors(badEmailErrors), true);
  assert.ok(badEmailErrors.email);
  assert.equal(badEmailErrors.name, undefined);

  const validErrors = validateContactForm({
    name: 'Sinta Maharani',
    email: 'sinta@kedaijogja.id',
    inquiryType: 'Pengembangan Aplikasi Web & Produk Digital',
    budget: 'Skala Bisnis / Startup (Rp 10 jt – Rp 35 jt)',
    message: 'Halo Zakiatha, saya tertarik diskusi pembuatan aplikasi web untuk usaha saya.',
  });
  assert.equal(hasContactErrors(validErrors), false);
});

test('createInquiryRecord trims fields and builds deterministic ZK reference ID', () => {
  const fixedDate = new Date('2026-12-12T10:00:00.000Z');
  const record = createInquiryRecord(
    {
      name: '  Andi Wijaya  ',
      email: ' andi@studio.id ',
      inquiryType: 'Diskusi & Konsultasi Teknis Santai',
      budget: '',
      message: '  Halo Zakiatha, mau diskusi soal web interaktif 3D buat pameran seni. ',
    },
    fixedDate
  );

  assert.equal(record.name, 'Andi Wijaya');
  assert.equal(record.email, 'andi@studio.id');
  assert.equal(record.budget, 'Belum pasti, yuk ngobrol dulu');
  assert.match(record.id, /^ZK-2026-\d{4}$/);
  assert.equal(record.submittedAt, fixedDate.toISOString());
});
