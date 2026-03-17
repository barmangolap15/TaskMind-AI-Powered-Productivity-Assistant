import { Slot } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../context/AuthContext';
import './globals.css';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <View className="flex-1">
          <Slot />
        </View>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
