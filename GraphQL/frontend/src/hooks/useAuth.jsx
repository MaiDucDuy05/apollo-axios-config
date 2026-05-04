import { createContext, useContext, useState, useEffect } from 'react';
import { useMutation } from '@apollo/client/react';
import { LOGIN_MUTATION, REGISTER_MUTATION, ME_QUERY } from '../graphql/auth';
import { tokenStorage } from '../utils/tokenStorage';
import apolloClient from '../config/apolloClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [loginMutation] = useMutation(LOGIN_MUTATION);
  const [registerMutation] = useMutation(REGISTER_MUTATION);

  // Check existing token on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (!tokenStorage.isLoggedIn()) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await apolloClient.query({
          query: ME_QUERY,
          fetchPolicy: 'network-only',
        });
        setUser(data.me);
      } catch {
        tokenStorage.clearTokens();
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    const { data } = await loginMutation({ variables: { email, password } });
    const { user: userData, accessToken, refreshToken } = data.login;
    tokenStorage.setTokens(accessToken, refreshToken);
    setUser(userData);
    return userData;
  };

  const register = async (name, email, password) => {
    const { data } = await registerMutation({ variables: { name, email, password } });
    const { user: userData, accessToken, refreshToken } = data.register;
    tokenStorage.setTokens(accessToken, refreshToken);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    tokenStorage.clearTokens();
    setUser(null);
    apolloClient.clearStore();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
