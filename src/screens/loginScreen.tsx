import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import {
  Animated,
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
  const { requestOtp, verifyOtp } = useApp();

  const [role, setRole] = useState<UserRole>('student');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [step, setStep] = useState(1); // 1 = enter email, 2 = enter OTP
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otpHint, setOtpHint] = useState('');

  const otpOpacity = useRef(new Animated.Value(0)).current;
  const otpTranslate = useRef(new Animated.Value(16)).current;
  const linkInputRef = useRef<TextInput | null>(null);

  // Role toggle

  function selectRole(r: UserRole) {
    if (step === 2) return; // lock role once OTP sent
    setRole(r);
    setError('');
  }

  // Step 1: send OTP

  async function handleSendOtp() {
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const result = await requestOtp(email.trim(), role);
      setLoading(false);
      setOtpCode(result.devOtp ?? '');
      setOtpHint(result.message ?? `OTP sent to ${email.trim()}`);
      setStep(2);
      Animated.parallel([
        Animated.timing(otpOpacity, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true
        }),
        Animated.timing(otpTranslate, {
          toValue: 0,
          duration: 350,
          useNativeDriver: true
        })
      ]).start(() => linkInputRef.current?.focus());
    } catch (error) {
      setLoading(false);
      setError(error instanceof Error ? error.message : 'Failed to send OTP.');
    }
  }

  // Step 2: verify OTP & login

  async function handleVerify() {
    if (!otpCode.trim()) {
      setError('Enter the 4-digit OTP.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      await verifyOtp(email.trim(), role, otpCode.trim());
      setLoading(false);
    } catch (error) {
      setLoading(false);
      setError(
        error instanceof Error ? error.message : 'OTP verification failed.'
      );
    }
  }

  async function handleResendOtp() {
    setError('');
    setLoading(true);

    try {
      const result = await requestOtp(email.trim(), role);
      setLoading(false);
      setOtpCode(result.devOtp ?? '');
      setOtpHint(result.message ?? `OTP resent to ${email.trim()}`);
      linkInputRef.current?.focus();
    } catch (error) {
      setLoading(false);
      setError(
        error instanceof Error ? error.message : 'Failed to resend OTP.'
      );
    }
  }

  // Render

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
            <View style={[s.inputWrap, step === 2 && s.inputDisabled]}>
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
                    ? 'student@university.edu'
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
                editable={step === 1}
              />
              {step === 2 && (
                <Ionicons name="checkmark-circle" size={18} color={C.accent} />
              )}
            </View>
          </View>

          {/* OTP boxes (animated) */}
          <Animated.View
            style={[
              s.otpSection,
              {
                opacity: otpOpacity,
                transform: [{ translateY: otpTranslate }]
              },
              step === 1 && { display: 'none' }
            ]}
          >
            <View style={s.otpHeader}>
              <Text style={s.label}>Enter OTP</Text>
              <Text style={s.otpHint}>
                {otpHint || 'Check your inbox'}
              </Text>
            </View>
            <TextInput
              ref={linkInputRef}
              style={s.linkInput}
              value={otpCode}
              onChangeText={(value) => {
                setOtpCode(value);
                setError('');
              }}
              placeholder="4-digit code"
              placeholderTextColor={C.primary40}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="number-pad"
            />
          </Animated.View>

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
            onPress={step === 1 ? handleSendOtp : handleVerify}
            activeOpacity={0.85}
            disabled={loading}
          >
            <Text style={s.ctaText}>
              {loading
                ? 'Please wait...'
                : step === 1
                  ? 'Send OTP'
                  : 'Verify & Login'}
            </Text>
            {!loading && (
              <Ionicons
                name={step === 1 ? 'arrow-forward' : 'checkmark'}
                size={18}
                color={C.white}
              />
            )}
          </TouchableOpacity>

          {/* OTP actions */}
          {step === 2 && (
            <View style={s.otpActionsRow}>
              <TouchableOpacity onPress={handleResendOtp} style={s.resendBtn}>
                <Text style={s.resendText}>Resend OTP</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setStep(1);
                  setOtpCode('');
                  setOtpHint('');
                  Animated.parallel([
                    Animated.timing(otpOpacity, {
                      toValue: 0,
                      duration: 200,
                      useNativeDriver: true
                    }),
                    Animated.timing(otpTranslate, {
                      toValue: 16,
                      duration: 200,
                      useNativeDriver: true
                    })
                  ]).start();
                }}
                style={s.resendBtn}
              >
                <Text style={s.resendText}>Change email</Text>
              </TouchableOpacity>
            </View>
          )}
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

  otpSection: { gap: 10 },
  otpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  otpHint: {
    fontSize: 12,
    color: C.primary40,
    fontStyle: 'italic'
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10
  },
  linkInput: {
    minHeight: 86,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.primary20,
    backgroundColor: C.white,
    color: C.primary,
    fontSize: 13,
    paddingHorizontal: 12,
    paddingVertical: 10,
    textAlignVertical: 'top'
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
  },

  resendBtn: {
    alignItems: 'center',
    paddingVertical: 6
  },
  otpActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  resendText: {
    fontSize: 13,
    color: C.primary60
  }
});
