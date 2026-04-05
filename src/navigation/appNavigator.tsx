import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { C } from '../constants/colors';
import { useApp } from '../context/appContext';

// Auth
import LoginScreen from '../screens/loginScreen';

// Student
import StudentDashboard from '../screens/dashboardScreen';
import EatNowScreen from '../screens/eatNow';
import HistoryScreen from '../screens/history';
import InProgressScreen from '../screens/inProgress';

// Admin
import CheckOrdersScreen from '../screens/checkOrder';
import AdminDashboard from '../screens/dashboard';
import FixedMenuScreen from '../screens/fixedMenu';
import MealUpdateScreen from '../screens/mealUpdate';
import StudentsScreen from '../screens/students';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ── Student bottom-tab navigator ─────────────────────────────────────────────

function StudentTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.primary40,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ focused, color }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: focused ? 'home' : 'home-outline',
            Order: focused ? 'add-circle' : 'add-circle-outline',
            Profile: focused ? 'person-circle' : 'person-circle-outline'
          };
          return (
            <Ionicons
              name={icons[route.name] ?? 'ellipse'}
              size={24}
              color={color}
            />
          );
        }
      })}
    >
      <Tab.Screen name="Home" component={StudentDashboard} />
      <Tab.Screen name="Order" component={EatNowScreen} />
      <Tab.Screen name="Profile" component={ProfilePlaceholder} />
    </Tab.Navigator>
  );
}

// Simple profile placeholder inside student tabs
function ProfilePlaceholder() {
  const { user, logout } = useApp();

  const initials =
    user?.name
      ?.split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) ?? 'NA';

  return (
    <View style={styles.placeholder}>
      <View style={styles.avatarCircle}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
      <Text style={styles.profileName}>{user?.name}</Text>
      <Text style={styles.profileSub}>{user?.email}</Text>
      {user && 'studentId' in user ? (
        <Text style={styles.profileSub}>{user.studentId}</Text>
      ) : null}
      <TouchableOpacity
        style={styles.logoutBtn}
        activeOpacity={0.8}
        onPress={() => {
          void logout();
        }}
      >
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Student stack (tabs + modal screens) ─────────────────────────────────────

function StudentStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="StudentTabs" component={StudentTabs} />
      <Stack.Screen name="InProgress" component={InProgressScreen} />
      <Stack.Screen name="History" component={HistoryScreen} />
    </Stack.Navigator>
  );
}

// ── Admin stack ───────────────────────────────────────────────────────────────

function AdminStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminDash" component={AdminDashboard} />
      <Stack.Screen name="CheckOrders" component={CheckOrdersScreen} />
      <Stack.Screen name="MealUpdate" component={MealUpdateScreen} />
      <Stack.Screen name="FixedMenu" component={FixedMenuScreen} />
      <Stack.Screen name="Students" component={StudentsScreen} />
    </Stack.Navigator>
  );
}

// ── Root navigator ────────────────────────────────────────────────────────────

export default function AppNavigator() {
  const { isAuthenticated, isHydrating, role } = useApp();

  if (isHydrating) {
    return (
      <View style={styles.hydratingWrap}>
        <Text style={styles.hydratingText}>Loading session...</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : role === 'student' ? (
        <Stack.Screen name="StudentRoot" component={StudentStack} />
      ) : (
        <Stack.Screen name="AdminRoot" component={AdminStack} />
      )}
    </Stack.Navigator>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  hydratingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.cream
  },
  hydratingText: {
    fontSize: 15,
    fontWeight: '600',
    color: C.primary
  },
  tabBar: {
    backgroundColor: C.white,
    borderTopColor: C.primary10,
    borderTopWidth: 1,
    height: 68,
    paddingBottom: 10,
    paddingTop: 8
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2
  },

  // Profile placeholder
  placeholder: {
    flex: 1,
    backgroundColor: C.cream,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 40
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: C.primary10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '600',
    color: C.primary
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    color: C.primary
  },
  profileSub: {
    fontSize: 14,
    color: C.primary60
  },
  logoutBtn: {
    marginTop: 24,
    backgroundColor: C.secondary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 14
  },
  logoutText: {
    color: C.white,
    fontWeight: '600',
    fontSize: 15
  }
});
