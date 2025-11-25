// src/context/AuthContext.js
import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
// For production: import * as SecureStore from 'expo-secure-store'; // or react-native-keychain

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [userToken, setUserToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // 🔐 Load token on app start
  useEffect(() => {
    const loadToken = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken'); // Replace with SecureStore in prod
        setUserToken(token);
      } catch (e) {
        console.warn('Failed to load token', e);
      } finally {
        setIsLoading(false);
      }
    };
    loadToken();
  }, []);

  // 🔑 Login: Save token securely
  const login = async (token) => {
    await AsyncStorage.setItem('userToken', token); // Use SecureStore.setItemAsync in prod
    setUserToken(token);
  };

  // 🚪 Logout: Clear token
  const logout = async () => {
    await AsyncStorage.removeItem('userToken'); // Use SecureStore.deleteItemAsync
    setUserToken(null);
  };

  return (
    <AuthContext.Provider value={{ userToken, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};