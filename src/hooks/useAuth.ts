import { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';

const useMockAuth = () => {
  const [loading, setLoading] = useState(true);
  const { setAuth, auth } = useStore();

  useEffect(() => {
    setTimeout(() => {
      setAuth({
        isAuthenticated: true,
        user: {
          id: 'mock-user-1',
          email: 'demo@example.com',
        },
      });
      setLoading(false);
    }, 500);
  }, [setAuth]);

  const signIn = async (_email?: string, _password?: string) => {
    setAuth({
      isAuthenticated: true,
      user: {
        id: 'mock-user-1',
        email: 'demo@example.com',
      },
    });
  };

  const signUp = async (_email?: string, _password?: string) => {
    setAuth({
      isAuthenticated: true,
      user: {
        id: 'mock-user-1',
        email: 'demo@example.com',
      },
    });
  };

  const signOut = async () => {
    setAuth({
      isAuthenticated: false,
      user: null,
    });
  };

  return {
    loading,
    auth,
    signIn,
    signUp,
    signOut,
  };
};

const useSupabaseAuth = () => {
  const [loading, setLoading] = useState(true);
  const { setAuth, auth } = useStore();

  useEffect(() => {
    setTimeout(() => {
      setAuth({
        isAuthenticated: true,
        user: {
          id: 'demo-user',
          email: 'demo@example.com',
        },
      });
      setLoading(false);
    }, 500);
  }, [setAuth]);

  const signIn = async (_email?: string, _password?: string) => {
    setAuth({
      isAuthenticated: true,
      user: {
        id: 'demo-user',
        email: 'demo@example.com',
      },
    });
  };

  const signUp = async (_email?: string, _password?: string) => {
    setAuth({
      isAuthenticated: true,
      user: {
        id: 'demo-user',
        email: 'demo@example.com',
      },
    });
  };

  const signOut = async () => {
    setAuth({
      isAuthenticated: false,
      user: null,
    });
  };

  return {
    loading,
    auth,
    signIn,
    signUp,
    signOut,
  };
};

export const useAuth = () => {
  const useMock = import.meta.env.VITE_USE_MOCK_DATA === 'true';
  return useMock ? useMockAuth() : useSupabaseAuth();
};
