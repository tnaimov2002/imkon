/**
 * ProfileScreen — User profile and settings
 */
import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, FONTS, SHADOWS } from '../theme';

const MENU_ITEMS = [
  { icon: 'person-outline', label: 'Shaxsiy ma\'lumotlar', color: '#3b82f6' },
  { icon: 'accessibility-outline', label: 'Maxsus imkoniyatlar', color: '#059669' },
  { icon: 'language-outline', label: 'Til sozlamalari', color: '#7c3aed' },
  { icon: 'notifications-outline', label: 'Bildirishnomalar', color: '#d97706' },
  { icon: 'lock-closed-outline', label: 'Xavfsizlik', color: '#ef4444' },
  { icon: 'help-circle-outline', label: 'Yordam', color: '#6b7280' },
];

const ACHIEVEMENTS = [
  { emoji: '🔥', title: '7 kunlik streak', desc: 'Ketma-ket tekshiruv' },
  { emoji: '🏆', title: 'Birinchi maqsad', desc: 'Kurs yakunlandi' },
  { emoji: '📝', title: 'Jurnal ustasi', desc: '10+ yozuv' },
];

export function ProfileScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Avatar Header */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>TT</Text>
          </View>
          <Text style={styles.name}>Toshmatov Temur</Text>
          <Text style={styles.email}>temur@imkon.uz</Text>
          <View style={styles.badgeRow}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Premium</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: '#dcfce7' }]}>
              <Text style={[styles.badgeText, { color: '#16a34a' }]}>Faol</Text>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>68%</Text>
            <Text style={styles.statLabel}>Progress</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>Yutuqlar</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>7</Text>
            <Text style={styles.statLabel}>Kun streak</Text>
          </View>
        </View>

        {/* Achievements */}
        <Text style={styles.sectionTitle}>Yutuqlarim</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.achievementsScroll}>
          {ACHIEVEMENTS.map((ach) => (
            <View key={ach.title} style={styles.achievementCard}>
              <Text style={styles.achievementEmoji}>{ach.emoji}</Text>
              <Text style={styles.achievementTitle}>{ach.title}</Text>
              <Text style={styles.achievementDesc}>{ach.desc}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Menu */}
        <Text style={styles.sectionTitle}>Sozlamalar</Text>
        <View style={styles.menuCard}>
          {MENU_ITEMS.map((item, i) => (
            <TouchableOpacity key={item.label} style={[styles.menuItem, i < MENU_ITEMS.length - 1 && styles.menuItemBorder]}>
              <View style={[styles.menuIcon, { backgroundColor: item.color + '15' }]}>
                <Ionicons name={item.icon as any} size={20} color={item.color} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Dark Mode Toggle */}
        <View style={styles.toggleCard}>
          <Ionicons name="moon-outline" size={20} color={COLORS.oila} />
          <Text style={styles.toggleLabel}>Tungi rejim</Text>
          <Switch
            trackColor={{ false: '#e5e7eb', true: COLORS.oila }}
            thumbColor="white"
            value={false}
          />
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
          <Text style={styles.logoutText}>Chiqish</Text>
        </TouchableOpacity>

        <Text style={styles.version}>IMKON v2.0.0 • Expo SDK 54</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: SPACING.lg },

  avatarSection: { alignItems: 'center', marginBottom: SPACING.xl },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.md,
  },
  avatarText: { fontSize: 28, fontWeight: '800', color: 'white' },
  name: { fontSize: FONTS.h2, fontWeight: '800', color: COLORS.text },
  email: { fontSize: FONTS.bodySm, color: COLORS.textSecondary, marginTop: 2 },
  badgeRow: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  badge: {
    backgroundColor: COLORS.primaryLight, paddingHorizontal: SPACING.md,
    paddingVertical: 4, borderRadius: RADIUS.full,
  },
  badgeText: { fontSize: FONTS.bodyXs, fontWeight: '600', color: COLORS.primary },

  statsRow: {
    flexDirection: 'row', backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.xl, ...SHADOWS.sm,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: FONTS.h2, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: FONTS.bodyXs, color: COLORS.textSecondary, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: '#f3f4f6', marginVertical: 4 },

  sectionTitle: {
    fontSize: FONTS.h4, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md,
  },
  achievementsScroll: { marginBottom: SPACING.xl },
  achievementCard: {
    backgroundColor: COLORS.card, borderRadius: RADIUS.md,
    padding: SPACING.lg, marginRight: SPACING.sm, width: 120,
    alignItems: 'center', ...SHADOWS.sm,
  },
  achievementEmoji: { fontSize: 28, marginBottom: 4 },
  achievementTitle: { fontSize: FONTS.bodyXs, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  achievementDesc: { fontSize: 10, color: COLORS.textMuted, textAlign: 'center', marginTop: 2 },

  menuCard: {
    backgroundColor: COLORS.card, borderRadius: RADIUS.lg, overflow: 'hidden',
    marginBottom: SPACING.lg, ...SHADOWS.sm,
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    padding: SPACING.lg,
  },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  menuIcon: {
    width: 36, height: 36, borderRadius: RADIUS.sm,
    justifyContent: 'center', alignItems: 'center',
  },
  menuLabel: { flex: 1, fontSize: FONTS.body, fontWeight: '500', color: COLORS.text },

  toggleCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.card, borderRadius: RADIUS.lg,
    padding: SPACING.lg, marginBottom: SPACING.lg, ...SHADOWS.sm,
  },
  toggleLabel: { flex: 1, fontSize: FONTS.body, fontWeight: '500', color: COLORS.text },

  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: SPACING.sm, padding: SPACING.lg,
    borderRadius: RADIUS.lg, borderWidth: 1, borderColor: '#fecaca',
    backgroundColor: '#fef2f2', marginBottom: SPACING.lg,
  },
  logoutText: { fontSize: FONTS.body, fontWeight: '600', color: COLORS.danger },

  version: {
    textAlign: 'center', fontSize: FONTS.bodyXs, color: COLORS.textMuted, marginBottom: SPACING.xl,
  },
});
