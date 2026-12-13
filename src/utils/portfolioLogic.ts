import {
  ProjectCategory,
  ProjectItem,
  ProjectSortKey,
} from '../data/portfolioData';

export type ThemeMode = 'dark' | 'light';

export interface ContactFormValues {
  name: string;
  email: string;
  inquiryType: string;
  budget: string;
  message: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  inquiryType?: string;
  message?: string;
}

export interface SubmittedInquiry {
  id: string;
  name: string;
  email: string;
  inquiryType: string;
  budget: string;
  message: string;
  submittedAt: string;
}

export function resolveInitialTheme(storedValue: string | null | undefined): ThemeMode {
  if (storedValue === 'light') {
    return 'light';
  }
  return 'dark';
}

export function toggleThemeValue(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}

export function filterAndSortProjects(
  projects: ProjectItem[],
  category: ProjectCategory,
  searchQuery: string,
  sortBy: ProjectSortKey
): ProjectItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = projects.filter((project) => {
    const matchesCategory = category === 'Semua' || project.category === category;
    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      project.title,
      project.subtitle,
      project.summary,
      project.forWho,
      project.category,
      project.client,
      project.repoName,
      ...project.highlights,
      ...project.stack,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'impact') {
      return b.impactScore - a.impactScore || b.year - a.year;
    }
    if (sortBy === 'title') {
      return a.title.localeCompare(b.title, 'id');
    }
    return b.year - a.year || b.impactScore - a.impactScore;
  });
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedMessage = values.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Boleh kenalan dulu? Isi nama panggilanmu minimal 2 huruf ya.';
  }

  if (!trimmedEmail) {
    errors.email = 'Alamat email diperlukan supaya Zakiatha bisa membalas pesanmu.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Format email sepertinya kurang pas (contoh: kamu@email.com).';
  }

  if (!values.inquiryType.trim()) {
    errors.inquiryType = 'Pilih dulu topik obrolan di atas biar makin nyambung.';
  }

  if (trimmedMessage.length < 15) {
    errors.message =
      'Tulis sedikit cerita atau pesan minimal 15 karakter supaya saya bisa membalas dengan pas.';
  }

  return errors;
}

export function hasContactErrors(errors: ContactFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function createInquiryRecord(
  values: ContactFormValues,
  now: Date = new Date()
): SubmittedInquiry {
  const numericSeed = Math.abs((now.getTime() % 9000) + 1000);
  return {
    id: `ZK-${now.getFullYear()}-${numericSeed}`,
    name: values.name.trim(),
    email: values.email.trim(),
    inquiryType: values.inquiryType.trim(),
    budget: values.budget.trim() || 'Belum pasti, yuk ngobrol dulu',
    message: values.message.trim(),
    submittedAt: now.toISOString(),
  };
}
