import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';
import { colors, spacing, fontSizes, radius } from '../../theme';
import { authAPI } from '../../services/api';

export default function OTPScreen({ route, navigation }) {
  const { phone, debugCode } = route.params;
  const { login } = useAuth();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(60);
  const inputs = useRef([]);

  useEffect(() => {
    const timer = setInterval(() => setCountdown(c => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, []);

  function handleDigit(text, index) {
    const digit = text.replace(/\D/g, '').slice(-1);
    const next = [...code];
    next[index] = digit;
    setCode(next);
    if (digit && index < 5) inputs.current[index + 1]?.focus();
    if (!digit && index > 0) inputs.current[index - 1]?.focus();
  }

  async function handleVerify() {
    const fullCode = code.join('');
    if (fullCode.length < 6) { setError('Entrez les 6 chiffres'); return; }
    setError('');
    setLoading(true);
    try {
      const data = await login(phone, fullCode);
      if (data.is_new_user) {
        navigation.replace('SetName');
      }
      // Si déjà enregistré, l'AuthContext va naviguer automatiquement
    } catch (e) {
      setError(e.message);
      setCode(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (countdown > 0) return;
    try {
      await authAPI.requestOTP(phone);
      setCountdown(60);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
            <Text style={styles.backText}>← Retour</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Vérification</Text>
          <Text style={styles.subtitle}>
            Code envoyé sur WhatsApp au{'\n'}
            <Text style={styles.phone}>{phone}</Text>
          </Text>

          {debugCode ? (
            <View style={styles.debugBox}>
              <Text style={styles.debugText}>🛠 Dev — Code : {debugCode}</Text>
            </View>
          ) : null}

          <View style={styles.otpRow}>
            {code.map((digit, i) => (
              <TextInput
                key={i}
                ref={r => (inputs.current[i] = r)}
                style={[styles.otpInput, digit && styles.otpFilled]}
                value={digit}
                onChangeText={t => handleDigit(t, i)}
                keyboardType="number-pad"
                maxLength={1}
                selectTextOnFocus
              />
            ))}
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button
            title="Vérifier"
            onPress={handleVerify}
            loading={loading}
            disabled={code.join('').length < 6}
            style={{ marginTop: spacing.xl }}
          />

          <TouchableOpacity style={styles.resendRow} onPress={handleResend} disabled={countdown > 0}>
            <Text style={[styles.resend, countdown > 0 && styles.resendDisabled]}>
              {countdown > 0 ? `Renvoyer dans ${countdown}s` : 'Renvoyer le code'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: spacing.lg },
  back: { marginBottom: spacing.xl },
  backText: { fontSize: fontSizes.md, color: colors.primary, fontWeight: '500' },
  title: { fontSize: fontSizes.xxl, fontWeight: '800', color: colors.black, marginBottom: spacing.sm },
  subtitle: { fontSize: fontSizes.md, color: colors.gray500, marginBottom: spacing.lg, lineHeight: 22 },
  phone: { color: colors.primary, fontWeight: '600' },
  debugBox: {
    backgroundColor: '#FFF3CD',
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginBottom: spacing.lg,
  },
  debugText: { fontSize: fontSizes.sm, color: '#856404', textAlign: 'center' },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  otpInput: {
    width: 48,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    textAlign: 'center',
    fontSize: fontSizes.xl,
    fontWeight: '700',
    color: colors.black,
  },
  otpFilled: { backgroundColor: colors.primaryLight, borderWidth: 2, borderColor: colors.primary },
  error: { color: colors.danger, fontSize: fontSizes.sm, textAlign: 'center', marginTop: spacing.xs },
  resendRow: { alignItems: 'center', marginTop: spacing.lg },
  resend: { fontSize: fontSizes.sm, color: colors.primary, fontWeight: '600' },
  resendDisabled: { color: colors.gray500 },
});
