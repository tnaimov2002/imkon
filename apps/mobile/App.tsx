/**
 * IMKON Mobile — App root with navigation
 */
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { HomeScreen } from './src/screens/HomeScreen';
import { RecoveryScreen } from './src/screens/RecoveryScreen';
import { OilaScreen } from './src/screens/OilaScreen';
import { MentorScreen } from './src/screens/MentorScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { COLORS } from './src/theme';

const Tab = createBottomTabNavigator();

function TabIcon({ name, color, size }: { name: string; color: string; size: number }) {
  return <Ionicons name={name as any} size={size} color={color} />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: '#9ca3af',
            tabBarStyle: {
              backgroundColor: '#ffffff',
              borderTopColor: '#f3f4f6',
              paddingBottom: 8,
              paddingTop: 8,
              height: 60,
            },
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '600',
            },
          }}
        >
          <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{
              tabBarLabel: 'Bosh sahifa',
              tabBarIcon: ({ color, size }) => <TabIcon name="home" color={color} size={size} />,
            }}
          />
          <Tab.Screen
            name="Recovery"
            component={RecoveryScreen}
            options={{
              tabBarLabel: "Sog'ayish",
              tabBarIcon: ({ color, size }) => <TabIcon name="compass" color={color} size={size} />,
            }}
          />
          <Tab.Screen
            name="Oila"
            component={OilaScreen}
            options={{
              tabBarLabel: 'Oila',
              tabBarIcon: ({ color, size }) => <TabIcon name="people" color={color} size={size} />,
            }}
          />
          <Tab.Screen
            name="Mentor"
            component={MentorScreen}
            options={{
              tabBarLabel: 'Mentor',
              tabBarIcon: ({ color, size }) => <TabIcon name="sparkles" color={color} size={size} />,
            }}
          />
          <Tab.Screen
            name="Profile"
            component={ProfileScreen}
            options={{
              tabBarLabel: 'Profil',
              tabBarIcon: ({ color, size }) => <TabIcon name="person" color={color} size={size} />,
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
