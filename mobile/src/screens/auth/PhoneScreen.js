import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authAPI } from '../../services/api';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { colors, spacing, fontSizes, radius } from '../../theme';

const COUNTRY_CODES = [
  { code: '+225', flag: '🇨🇮', name: 'Côte d\'Ivoire' },
  { code: '+221', flag: '🇸🇳', name: 'Sénégal' },
  { code: '+223', flag: '🇲🇱', name: 'Mali' },
  { code: '+226', flag: '🇧🇫', name: 'Burkina Faso' },
  { code: '+33', flag: '🇫🇷', name: 'France' },
];

export default function PhoneScreen({ navigation }) {
  const [countryCode, setCountryCode] = useState('+225');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPicker, setShowPicker] = useState(false);

  const selected = COUNTRY_CODES.find(c => c.code === countryCode);

  async function handleSend() {
    const cleaned = phone.replace(/\s/g, '');
    if (!cleaned || cleaned.length < 8) {
      setError('Numéro invalide');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const fullPhone = `${countryCode}${cleaned}`;
      const data = await authAPI.requestOTP(fullPhone);
      navigation.navigate('OTP', { phone: fullPhone, debugCode: data.debug_code });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.logoArea}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoText}>D</Text>
            </View>
            <Text style={styles.appName}>Djako</Text>
            <Text style={styles.tagline}>Gérez vos tontines en toute confiance</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.title}>Votre numéro</Text>
            <Text style={styles.subtitle}>
              Nous vous enverrons un code de vérification par WhatsApp
            </Text>

            <Text style={styles.fieldLabel}>Indicatif pays</Text>
            <TouchableOpacity style={styles.picker} onPress={() => setShowPicker(!showPicker)}>
              <Text style={styles.pickerText}>{selected?.flag} {selected?.code} — {selected?.name}</Text>
              <Text style={styles.chevron}>{showPicker ? '▲' : '▼'}</Text>
            </TouchableOpacity>

            {showPicker && (
              <View style={styles.dropdown}>
                {COUNTRY_CODES.map(c => (
                  <TouchableOpacity
                    key={c.code}
                    style={styles.dropdownItem}
                    onPress={() => { setCountryCode(c.code); setShowPicker(false); }}
                  >
                    <Text style={styles.dropdownText}>{c.flag} {c.code} — {c.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Input
              label="Numéro de téléphone"
              placeholder="07 12 34 56 78"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              error={error}
              style={{ marginTop: spacing.sm }}
            />

            <Button
              title="Continuer"
              onPress={handleSend}
              loading={loading}
              disabled={!phone}
              style={{ marginTop: spacing.md }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: spacing.lg },
  logoArea: { alignItems: 'center', marginTop: spacing.xxl, marginBottom: spacing.xl },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  logoText: { fontSize: 36, fontWeight: '800', color: colors.white },
  appName: { fontSize: fontSizes.xxl, fontWeight: '800', color: colors.primaryDark, marginBottom: 4 },
  tagline: { fontSize: fontSizes.sm, color: colors.gray500, textAlign: 'center' },
  form: { flex: 1 },
  title: { fontSize: fontSizes.xl, fontWeight: '700', color: colors.black, marginBottom: spacing.xs },
  subtitle: { fontSize: fontSizes.sm, color: colors.gray500, marginBottom: spacing.lg, lineHeight: 20 },
  fieldLabel: { fontSize: fontSizes.sm, color: colors.gray700, marginBottom: spacing.xs, fontWeight: '500' },
  picker: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  pickerText: { fontSize: fontSizes.md, color: colors.black },
  chevron: { fontSize: fontSizes.xs, color: colors.gray500 },
  dropdown: { backgroundColor: colors.white, borderRadius: radius.md, marginBottom: spacing.sm, overflow: 'hidden' },
  dropdownItem: { paddingHorizontal: spacing.md, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  dropdownText: { fontSize: fontSizes.md, color: colors.black },
});
