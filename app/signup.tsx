import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth, db } from '../firebaseConfig';
import { allSignupFieldsFilled } from '../utils/validation';

export default function SignUp() {
  const [name, setName] = useState('');
  const [age, setAge] = useState<Date | null>(null);
  const [showDate, setShowDate] = useState(false);
  const [gender, setGender] = useState<'male' | 'female' | 'other' | ''>('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const router = useRouter();

  const onChangeDate = (_: any, selected?: Date) => {
    setShowDate(Platform.OS === 'ios');
    if (selected) setAge(selected);
  };

  async function onSignup() {
    if (!allSignupFieldsFilled({ name, email, password, confirm, age, gender })) {
      return Alert.alert('Validation', 'Please complete all fields correctly');
    }

    setLoading(true);

    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      // write profile to firestore
      const userRef = doc(db, 'users', cred.user.uid);
      await setDoc(userRef, {
        name: name.trim(),
        age: age ? age.toISOString() : null,
        gender: gender || null,
        email: email.trim(),
        createdAt: new Date().toISOString(),
      });

      Alert.alert('Success', 'Account created. Please sign in.');
      router.replace('/signin');
    } catch (err: any) {
      Alert.alert('Signup failed', err.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  const [loading, setLoading] = useState(false);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-slate-950">
      <View className="flex-1 px-6 pt-8">
        
        {/* Header */}
        <Text className="text-3xl font-bold text-white mb-2">
          Create Account
        </Text>
        <Text className="text-slate-400 mb-6">
          Sign up to get started
        </Text>

        {/* Name */}
        <View className="flex-row items-center bg-slate-900 rounded-xl mb-4 px-4 py-3 border border-slate-800">
          <Ionicons name="person-outline" size={20} color="#94a3b8" />
          <TextInput
            placeholder="Full name"
            placeholderTextColor="#94a3b8"
            value={name}
            onChangeText={setName}
            className="ml-3 flex-1 text-white text-base"
          />
        </View>

        {/* Date */}
        <TouchableOpacity
          onPress={() => setShowDate(true)}
          className="bg-slate-900 rounded-xl mb-4 px-4 py-4 border border-slate-800"
        >
          <Text className="text-white text-base">
            {age ? age.toDateString() : 'Select date of birth'}
          </Text>
        </TouchableOpacity>

        {showDate && (
          <DateTimePicker
            value={age || new Date(2000, 0, 1)}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            themeVariant="dark"
            onChange={onChangeDate}
          />
        )}

        {/* Gender */}
        <View className="flex-row justify-between mb-5">
          {(['male', 'female', 'other'] as const).map((g) => (
            <TouchableOpacity
              key={g}
              onPress={() => setGender(g)}
              className={`flex-1 mx-1 py-3 rounded-full items-center ${
                gender === g ? 'bg-violet-600' : 'bg-slate-800'
              }`}
            >
              <Text
                className={`capitalize font-medium ${
                  gender === g ? 'text-white' : 'text-slate-400'
                }`}
              >
                {g}
              </Text>
            </TouchableOpacity>
          ))}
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
        <View className="flex-row items-center bg-slate-900 rounded-xl mb-4 px-4 py-3 border border-slate-800">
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

        {/* Confirm Password */}
        <View className="flex-row items-center bg-slate-900 rounded-xl mb-6 px-4 py-3 border border-slate-800">
          <Ionicons name="lock-closed-outline" size={20} color="#94a3b8" />
          <TextInput
            placeholder="Confirm password"
            placeholderTextColor="#94a3b8"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            className="ml-3 flex-1 text-white text-base"
          />
        </View>

        {/* Button */}
        <TouchableOpacity
          disabled={
            !allSignupFieldsFilled({ name, email, password, confirm, age, gender }) || loading
          }
          onPress={onSignup}
          className={`w-full py-4 rounded-xl items-center ${
            allSignupFieldsFilled({ name, email, password, confirm, age, gender }) && !loading
              ? 'bg-violet-600'
              : 'bg-slate-800'
          }`}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-semibold text-base">
              Sign Up
            </Text>
          )}
        </TouchableOpacity>

        {/* Footer */}
        <TouchableOpacity
          onPress={() => router.push('/signin')}
          className="mt-6 items-center"
        >
          <Text className="text-slate-400">
            Already have an account?{' '}
            <Text className="text-violet-400 font-medium">Sign in</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}