import React from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import { colors, radius, fontSizes, spacing } from '../theme';

export default function Input({ label, error, style, ...props }) {
  return (
    <View style={[styles.wrapper, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, error && styles.inputError]}
        placeholderTextColor={colors.gray500}
        {...props}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.md },
  label: { fontSize: fontSizes.sm, color: colors.gray700, marginBottom: spacing.xs, fontWeight: '500' },
  input: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontSize: fontSizes.md,
    color: colors.black,
  },
  inputError: { borderWidth: 1.5, borderColor: colors.danger },
  error: { fontSize: fontSizes.xs, color: colors.danger, marginTop: 4 },
});
