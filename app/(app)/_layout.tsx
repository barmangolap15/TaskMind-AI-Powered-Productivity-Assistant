import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

// read colors from tailwind config to avoid hardcoded hex
const tw = require('../../tailwind.config.js');
const COLORS: any = (tw && tw.theme && tw.theme.extend && tw.theme.extend.colors) || {};
const TAB_ACTIVE = COLORS.violet?.['600'] ?? '#7c3aed';
const TAB_INACTIVE = COLORS.slate?.['400'] ?? '#9ca3af';
const BG = COLORS['bg-900'] ?? '#0f172a';

export default function Layout() {
  return (
    <Tabs
      initialRouteName="home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size, focused }) => {
          let iconName: any = 'home-outline';
          if (route.name === 'home') iconName = focused ? 'home' : 'home-outline';
          if (route.name === 'assistant') iconName = focused ? 'chatbubble' : 'chatbubble-outline';
          if (route.name === 'profile') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={size ?? 24} color={color} />;
        },
        tabBarActiveTintColor: TAB_ACTIVE,
        tabBarInactiveTintColor: TAB_INACTIVE,
        tabBarStyle: { backgroundColor: BG, borderTopColor: '#020617' },
        sceneContainerStyle: { backgroundColor: BG },
      })}
    >
    </Tabs>
  );
}