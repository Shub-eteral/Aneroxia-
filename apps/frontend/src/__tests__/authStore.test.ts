import { useAuthStore } from '../stores/authStore';

describe('authStore Zustand Store', () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
  });

  test('login sets state correctly', () => {
    useAuthStore.getState().login('mock-jwt-token', 'user-123', 'SereneUser', false);
    
    const state = useAuthStore.getState();
    expect(state.token).toBe('mock-jwt-token');
    expect(state.userId).toBe('user-123');
    expect(state.userName).toBe('SereneUser');
    expect(state.isAnonymous).toBe(false);
  });

  test('logout resets state cleanly', () => {
    useAuthStore.getState().login('mock-jwt-token', 'user-123', 'SereneUser', false);
    useAuthStore.getState().logout();
    
    const state = useAuthStore.getState();
    expect(state.token).toBeNull();
    expect(state.userId).toBeNull();
    expect(state.userName).toBeNull();
  });
});
