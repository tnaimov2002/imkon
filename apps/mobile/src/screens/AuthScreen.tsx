/**
 * AuthScreen — Login/Register screen for IMKON mobile
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, FONTS } from '../theme';
import { useAuth } from '../providers/AuthProvider';

export function AuthScreen() {
  const { signIn, signUp } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Xatolik', 'Email va parolni kiriting');
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) Alert.alert('Xatolik', error.message);
      } else {
        if (!fullName) {
          Alert.alert('Xatolik', 'Ismingizni kiriting');
          setLoading(false);
          return;
        }
        const { error } = await signUp(email, password, fullName);
        if (error) Alert.alert('Xatolik', error.message);
        else Alert.alert('Muvaffaqiyat', "Ro'yxatdan o'tdingiz! Tizimga kiring.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <LinearGradient
            colors={COLORS.gradientPrimary}
            style={styles.logoIcon}
          >
            <Ionicons name="accessibility" size={32} color="white" />
          </LinearGradient>
          <Text style={styles.logoText}>IMKON</Text>
          <Text style={styles.tagline}>
            Har bir inson uchun teng imkoniyatlar
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Text style={styles.formTitle}>
            {isLogin ? 'Kirish' : "Ro'yxatdan o'tish"}
          </Text>

          {!isLogin && (
            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color={COLORS.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="To'liq ism"
                placeholderTextColor={COLORS.textMuted}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />
            </View>
          )}

          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color={COLORS.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={COLORS.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color={COLORS.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="Parol"
              placeholderTextColor={COLORS.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={COLORS.gradientPrimary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitGradient}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.submitText}>
                  {isLogin ? 'Kirish' : "Ro'yxatdan o'tish"}
                </Text>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchBtn}
            onPress={() => setIsLogin(!isLogin)}
          >
            <Text style={styles.switchText}>
              {isLogin
                ? "Hisobingiz yo'qmi? Ro'yxatdan o'ting"
                : "Hisobingiz bormi? Kiring"}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { flex: 1, justifyContent: 'center', padding: SPACING.xl },
  logoContainer: { alignItems: 'center', marginBottom: 40 },
  logoIcon: {
    width: 64, height: 64, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  logoText: {
    fontSize: 32, fontWeight: '900', color: COLORS.primary,
    letterSpacing: 2,
  },
  tagline: {
    fontSize: FONTS.bodySm, color: COLORS.textSecondary,
    marginTop: 4, textAlign: 'center',
  },
  form: { gap: 12 },
  formTitle: {
    fontSize: FONTS.h2, fontWeight: '800', color: COLORS.text,
    textAlign: 'center', marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.card, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md, height: 52,
    borderWidth: 1, borderColor: '#e5e7eb',
  },
  input: {
    flex: 1, marginLeft: SPACING.sm,
    fontSize: FONTS.body, color: COLORS.text,
  },
  submitBtn: { marginTop: 8, borderRadius: RADIUS.md, overflow: 'hidden' },
  submitBtnDisabled: { opacity: 0.6 },
  submitGradient: {
    height: 52, justifyContent: 'center', alignItems: 'center',
  },
  submitText: { color: 'white', fontSize: FONTS.body, fontWeight: '700' },
  switchBtn: { alignItems: 'center', paddingVertical: SPACING.md },
  switchText: { color: COLORS.primary, fontSize: FONTS.bodySm, fontWeight: '600' },
});
