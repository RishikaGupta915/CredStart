import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../constants/colors';
import { useApp } from '../context/appContext';
import type { UserRole } from '../types/app';

export default function LoginScreen() {
  const { login } = useApp();

  const [role, setRole] = useState<UserRole>('student');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function selectRole(r: UserRole) {
    setRole(r);
    setError('');
  }

  async function handleLogin() {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (!normalizedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (role === 'student' && !normalizedEmail.endsWith('@vitstudent.ac.in')) {
      setError('Only @vitstudent.ac.in emails can login as student.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await login(normalizedEmail, role);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      setError(error instanceof Error ? error.message : 'Login failed.');
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo */}
          <View style={s.logoWrap}>
            <View style={s.logoBox}>
              <Ionicons name="cafe-outline" size={32} color={C.accent} />
            </View>
            <Text style={s.appName}>CredStart</Text>
            <Text style={s.tagline}>Manage your daily meals & credits</Text>
          </View>

          {/* Role toggle */}
          <View style={s.toggleWrap}>
            {(['student', 'admin'] as UserRole[]).map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => selectRole(r)}
                style={[s.toggleBtn, role === r && s.toggleBtnActive]}
                activeOpacity={0.8}
              >
                <Text style={[s.toggleText, role === r && s.toggleTextActive]}>
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Email */}
          <View style={s.fieldGroup}>
            <Text style={s.label}>Email Address</Text>
            <View style={s.inputWrap}>
              <Ionicons
                name="mail-outline"
                size={18}
                color={C.primary40}
                style={s.inputIcon}
              />
              <TextInput
                style={s.input}
                placeholder={
                  role === 'student'
                    ? 'student@vitstudent.ac.in'
                    : 'admin@mess.edu'
                }
                placeholderTextColor={C.primary40}
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  setError('');
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          <Text style={s.helperText}>
            OTP is disabled. Login now works directly with your email.
          </Text>

          {/* Error */}
          {error ? (
            <View style={s.errorBox}>
              <Ionicons
                name="alert-circle-outline"
                size={15}
                color={C.secondary}
              />
              <Text style={s.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Primary CTA */}
          <TouchableOpacity
            style={[s.cta, loading && s.ctaLoading]}
            onPress={handleLogin}
            activeOpacity={0.85}
            disabled={loading}
          >
            <Text style={s.ctaText}>
              {loading ? 'Please wait...' : 'Login'}
            </Text>
            {!loading && (
              <Ionicons name="arrow-forward" size={18} color={C.white} />
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Styles

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.cream
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
    gap: 20
  },

  logoWrap: {
    alignItems: 'center',
    marginBottom: 12,
    gap: 8
  },
  logoBox: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: C.accent10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.accent,
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4
  },
  appName: {
    fontSize: 26,
    fontWeight: '700',
    color: C.primary,
    letterSpacing: -0.5
  },
  tagline: {
    fontSize: 14,
    color: C.primary60
  },

  toggleWrap: {
    flexDirection: 'row',
    backgroundColor: C.primary10,
    borderRadius: 16,
    padding: 4,
    gap: 4
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center'
  },
  toggleBtnActive: {
    backgroundColor: C.white,
    shadowColor: C.primary,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2
  },
  toggleText: {
    fontSize: 15,
    fontWeight: '500',
    color: C.primary60
  },
  toggleTextActive: {
    color: C.accent,
    fontWeight: '600'
  },

  fieldGroup: { gap: 6 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: C.primary
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.primary20,
    paddingHorizontal: 14,
    height: 52,
    gap: 8
  },
  inputDisabled: {
    backgroundColor: C.primary5,
    borderColor: C.accent20
  },
  inputIcon: { marginRight: 2 },
  input: {
    flex: 1,
    fontSize: 15,
    color: C.primary
  },
  helperText: {
    fontSize: 13,
    color: C.primary60,
    textAlign: 'center'
  },

  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.secondary10,
    padding: 12,
    borderRadius: 12
  },
  errorText: {
    fontSize: 13,
    color: C.secondary,
    flex: 1
  },

  cta: {
    backgroundColor: C.accent,
    borderRadius: 16,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: C.accent,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
    marginTop: 4
  },
  ctaLoading: { opacity: 0.7 },
  ctaText: {
    color: C.white,
    fontSize: 16,
    fontWeight: '600'
  }
});
