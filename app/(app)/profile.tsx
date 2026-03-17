import { useRouter } from 'expo-router';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth, db } from '../../firebaseConfig';

export default function Profile() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        router.replace('/signin');
        return;
      }
      setUserEmail(u.email);
      const ref = doc(db, 'users', u.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) setProfile(snap.data());
    });
    return unsub;
  }, []);

  async function onSignOut() {
    await signOut(auth);
  }

  return (
    <SafeAreaView className="flex-1 px-6 bg-bg-900">
      <View className="mt-8">
        <Text className="text-2xl font-bold text-white">Profile</Text>
        <Text className="text-slate-400 mt-2">Signed in as: {userEmail}</Text>

        {profile && (
          <View className="mt-4">
            <Text className="text-white">Name: {profile.name}</Text>
            <Text className="text-white">Gender: {profile.gender}</Text>
            <Text className="text-white">Age: {profile.age ? new Date(profile.age).toDateString() : 'n/a'}</Text>
          </View>
        )}

        <TouchableOpacity onPress={onSignOut} className="mt-6 bg-red-500 px-4 py-2 rounded">
          <Text className="text-white">Sign out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
