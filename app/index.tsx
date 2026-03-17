import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function StartPage() {
  const router = useRouter();

  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (user) {
        // navigate to home immediately when user is present
        router.replace('/(app)/home');
        return;
      }

      // not authenticated: show splash for 3.5s then go to signin
      const t = setTimeout(() => {
        router.replace('/signin');
      }, 3500);
      return () => clearTimeout(t);
    }
  }, [loading, user]);

  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-2xl font-bold">Welcome</Text>
      {loading ? <ActivityIndicator className="mt-4" /> : <Text className="mt-4 text-gray-500">Loading...</Text>}
    </View>
  );
}
