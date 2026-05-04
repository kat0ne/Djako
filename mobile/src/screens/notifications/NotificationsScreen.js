import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FAB from '../../components/FAB';
import { colors, spacing, fontSizes, radius, shadows } from '../../theme';

// Notifications mockées côté mobile pour le MVP
function getMockNotifications() {
  return [
    {
      id: '1',
      type: 'reminder',
      title: 'Rappel de paiement',
      body: 'Votre cotisation pour Épargne Famille est due dans 5 jours.',
      time: 'Il y a 2h',
      unread: true,
    },
    {
      id: '2',
      type: 'payment',
      title: 'Paiement reçu',
      body: 'Kofi Mensah a payé 25 000 FCFA pour Épargne Famille.',
      time: 'Il y a 5h',
      unread: true,
    },
    {
      id: '3',
      type: 'member',
      title: 'Nouveau membre',
      body: 'Awa Koné a rejoint Épargne Famille.',
      time: 'Hier',
      unread: false,
    },
    {
      id: '4',
      type: 'reminder',
      title: 'Rappel',
      body: 'Cotisation Collègues Bureau due vendredi.',
      time: 'Hier',
      unread: false,
    },
  ];
}

const ICONS = {
  reminder: '🔔',
  payment: '💳',
  member: '👥',
  cycle: '🔄',
};

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    setNotifications(getMockNotifications());
  }, []);

  function markRead(id) {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: false } : n));
  }

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.background }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.back}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Notifications</Text>
          <View style={{ width: 24 }} />
        </View>
      </SafeAreaView>

      <FlatList
        data={notifications}
        keyExtractor={i => i.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, item.unread && styles.cardUnread, shadows.sm]}
            onPress={() => markRead(item.id)}
            activeOpacity={0.85}
          >
            {item.unread && <View style={styles.unreadBar} />}
            <View style={styles.iconWrap}>
              <Text style={styles.icon}>{ICONS[item.type] || '🔔'}</Text>
            </View>
            <View style={styles.content}>
              <View style={styles.contentHeader}>
                <Text style={styles.notifTitle}>{item.title}</Text>
                <Text style={styles.time}>{item.time}</Text>
              </View>
              <Text style={styles.body}>{item.body}</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 40, marginBottom: spacing.md }}>🔕</Text>
            <Text style={styles.emptyText}>Aucune notification</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
      <FAB onPress={() => navigation.navigate('CreateGroup')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  back: { fontSize: fontSizes.xl, color: colors.black },
  title: { fontSize: fontSizes.xl, fontWeight: '700', color: colors.black },
  list: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: 100 },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  cardUnread: { borderLeftWidth: 3, borderLeftColor: colors.primary },
  unreadBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, backgroundColor: colors.primary },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  icon: { fontSize: 18 },
  content: { flex: 1 },
  contentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  notifTitle: { fontSize: fontSizes.sm, fontWeight: '700', color: colors.black },
  time: { fontSize: fontSizes.xs, color: colors.gray500 },
  body: { fontSize: fontSizes.sm, color: colors.gray700, lineHeight: 18 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyText: { fontSize: fontSizes.md, color: colors.gray500, fontWeight: '500' },
});
