import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserProfile } from '../types';
import { loadProfile, saveProfile, clearProfile as clearProfileStorage } from '../services/ProfileService';

/**
 * UserProfile Context — Centralized profile state
 *
 * Wraps the entire app so any screen can access
 * the current user profile without async loads.
 */

interface UserProfileContextValue {
  profile: UserProfile | null;
  isLoading: boolean;
  setProfile: (profile: UserProfile) => Promise<void>;
  clearProfile: () => Promise<void>;
}

const UserProfileContext = createContext<UserProfileContextValue | undefined>(undefined);

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const loaded = await loadProfile();
      setProfileState(loaded);
      setIsLoading(false);
    })();
  }, []);

  const setProfile = async (newProfile: UserProfile) => {
    setProfileState(newProfile);
    await saveProfile(newProfile);
  };

  const clearProfileFn = async () => {
    setProfileState(null);
    await clearProfileStorage();
  };

  return (
    <UserProfileContext.Provider
      value={{ profile, isLoading, setProfile, clearProfile: clearProfileFn }}
    >
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile(): UserProfileContextValue {
  const ctx = useContext(UserProfileContext);
  if (!ctx) {
    throw new Error('useUserProfile must be used within UserProfileProvider');
  }
  return ctx;
}
