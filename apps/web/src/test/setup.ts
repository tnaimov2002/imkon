import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// Initialize i18n for tests
import '@imkon/i18n';

// Mock Supabase client for tests
vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
      signInWithPassword: vi.fn(),
      signInWithOtp: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      verifyOtp: vi.fn(),
    },
  },
}));
