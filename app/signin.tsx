import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth } from '../firebaseConfig';
import { isValidEmail } from '../utils/validation';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  async function onLogin() {
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.replace('/(app)/home');
    } catch (err: any) {
      Alert.alert('Sign in failed', err.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  const [loading, setLoading] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-slate-950 px-6 justify-center">
      
      {/* Header */}
      <View className="mb-8">
        <Text className="text-3xl font-bold text-white">
          Welcome Back 👋
        </Text>
        <Text className="text-slate-400 mt-2">
          Sign in to continue
        </Text>
      </View>

      {/* Email */}
      <View className="flex-row items-center bg-slate-900 rounded-xl mb-4 px-4 py-3 border border-slate-800">
        <Ionicons name="mail-outline" size={20} color="#94a3b8" />
        <TextInput
          placeholder="Email"
          placeholderTextColor="#94a3b8"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          className="ml-3 flex-1 text-white text-base"
        />
      </View>

      {/* Password */}
      <View className="flex-row items-center bg-slate-900 rounded-xl mb-6 px-4 py-3 border border-slate-800">
        <Ionicons name="lock-closed-outline" size={20} color="#94a3b8" />
        <TextInput
          placeholder="Password"
          placeholderTextColor="#94a3b8"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          className="ml-3 flex-1 text-white text-base"
        />
      </View>

      {/* Login Button */}
      <TouchableOpacity
        disabled={loading || !isValidEmail(email)}
        onPress={onLogin}
        className={`w-full py-4 rounded-xl items-center ${
          !loading && isValidEmail(email)
            ? 'bg-violet-600'
            : 'bg-slate-800'
        }`}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-white font-semibold text-base">
            Login
          </Text>
        )}
      </TouchableOpacity>

      {/* Footer */}
      <TouchableOpacity
        onPress={() => router.push('/signup')}
        className="mt-6 items-center"
      >
        <Text className="text-slate-400">
          New here?{' '}
          <Text className="text-violet-400 font-medium">
            Create account
          </Text>
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}