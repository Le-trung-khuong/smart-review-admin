import { createContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from '@/firebase/auth';
import { AuthService } from '@/services/AuthService';
import { useDocument } from '@/hooks/useDocument';
import type { User as UserModel } from '@/models/User';

interface AuthContextType {
  user: User | null;
  role: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>(null!);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { data: userProfile } = useDocument<UserModel>('users', user?.uid);

  useEffect(() => {
    const unsub = AuthService.onAuthChanged((firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsub;
  }, []);

  const role = userProfile?.role ?? null;

  const login = async (email: string, password: string) => {
    await AuthService.login(email, password);
  };

  const logout = async () => {
    await AuthService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};