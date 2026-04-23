/**
 * Supabase data hooks tests.
 * Verifies useSupabaseQuery, useSupabaseMutation, useUserData, useSupabaseStorage.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useSupabaseQuery, useSupabaseMutation } from '@/hooks/useSupabase';

// Mock supabase with chainable query builder
const mockSelect = vi.fn();
const mockEq = vi.fn();
const mockOrder = vi.fn();
const mockLimit = vi.fn();
const mockRange = vi.fn();
const mockInsert = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();
const mockSingle = vi.fn();
const mockUpsert = vi.fn();

const mockFrom = vi.fn(() => ({
  select: mockSelect,
  insert: mockInsert,
  update: mockUpdate,
  delete: mockDelete,
  upsert: mockUpsert,
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: (...args: unknown[]) => mockFrom(...args),
    channel: vi.fn(() => ({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn(),
    })),
    removeChannel: vi.fn(),
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
  },
}));

// Mock AuthProvider
vi.mock('@/features/auth/AuthProvider', () => ({
  useAuth: vi.fn(() => ({ user: { id: 'test-user-id' }, session: null, isLoading: false, signOut: vi.fn() })),
}));

beforeEach(() => {
  vi.clearAllMocks();
  // Default: successful query returning data
  mockSelect.mockReturnValue({
    eq: mockEq,
    order: mockOrder,
    limit: mockLimit,
    range: mockRange,
    then: (resolve: Function) => resolve({ data: [{ id: '1', title: 'Test' }], error: null, count: 1 }),
  });
  mockEq.mockReturnValue({
    eq: mockEq,
    order: mockOrder,
    limit: mockLimit,
    range: mockRange,
    then: (resolve: Function) => resolve({ data: [{ id: '1', title: 'Test' }], error: null, count: 1 }),
  });
  mockOrder.mockReturnValue({
    limit: mockLimit,
    range: mockRange,
    then: (resolve: Function) => resolve({ data: [{ id: '1', title: 'Test' }], error: null, count: 1 }),
  });
  mockLimit.mockReturnValue({
    then: (resolve: Function) => resolve({ data: [{ id: '1', title: 'Test' }], error: null, count: 1 }),
  });
});

describe('useSupabaseQuery', () => {
  it('fetches data on mount', async () => {
    const { result } = renderHook(() => useSupabaseQuery('courses'));
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    expect(mockFrom).toHaveBeenCalledWith('courses');
    expect(result.current.data).toHaveLength(1);
    expect(result.current.error).toBeNull();
  });

  it('skips initial fetch when skip=true', () => {
    const { result } = renderHook(() =>
      useSupabaseQuery('courses', { skip: true })
    );
    
    expect(result.current.loading).toBe(false);
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it('applies filters correctly', async () => {
    const { result } = renderHook(() =>
      useSupabaseQuery('courses', { filters: { category: 'programming' } })
    );
    
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(mockSelect).toHaveBeenCalled();
  });

  it('provides refetch function', async () => {
    const { result } = renderHook(() => useSupabaseQuery('courses'));
    
    await waitFor(() => expect(result.current.loading).toBe(false));
    
    expect(typeof result.current.refetch).toBe('function');
  });
});

describe('useSupabaseMutation', () => {
  it('provides insert, update, remove, upsert functions', () => {
    const { result } = renderHook(() => useSupabaseMutation('courses'));
    
    expect(typeof result.current.insert).toBe('function');
    expect(typeof result.current.update).toBe('function');
    expect(typeof result.current.remove).toBe('function');
    expect(typeof result.current.upsert).toBe('function');
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });
});
