/**
 * OilaScreen — Family Hub for mobile
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, FONTS, SHADOWS } from '../theme';

const FAMILY_MEMBERS = [
  { name: 'Toshmatov T.', role: 'Bosh foydalanuvchi', emoji: '👤', color: '#3b82f6' },
  { name: 'Nilufar T.', role: 'Turmush o\'rtog\'i', emoji: '👩', color: '#ec4899' },
  { name: 'Jasur T.', role: 'Farzand', emoji: '👦', color: '#22c55e' },
  { name: 'Malika T.', role: 'Farzand', emoji: '👧', color: '#f59e0b' },
];

const EVENTS = [
  { title: 'Shifokor uchrashuvi', time: '09:00', type: 'health', color: '#ef4444' },
  { title: "Jasur maktab yig'ilishi", time: '14:00', type: 'education', color: '#3b82f6' },
  { title: 'Oilaviy tushlik', time: '18:00', type: 'family', color: '#7c3aed' },
];

export function OilaScreen() {
  const [tab, setTab] = useState<'members' | 'calendar'>('members');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Hero */}
        <LinearGradient
          colors={COLORS.gradientOila}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Text style={styles.heroBadge}>IMKON Oila</Text>
          <Text style={styles.heroTitle}>Oila — kuch manbai</Text>
          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>4</Text>
              <Text style={styles.heroStatLabel}>A'zo</Text>
            </View>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>3</Text>
              <Text style={styles.heroStatLabel}>Bugungi tadbirlar</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, tab === 'members' && styles.tabActive]}
            onPress={() => setTab('members')}
          >
            <Text style={[styles.tabText, tab === 'members' && styles.tabTextActive]}>A'zolar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, tab === 'calendar' && styles.tabActive]}
            onPress={() => setTab('calendar')}
          >
            <Text style={[styles.tabText, tab === 'calendar' && styles.tabTextActive]}>Taqvim</Text>
          </TouchableOpacity>
        </View>

        {/* Members */}
        {tab === 'members' && FAMILY_MEMBERS.map((member) => (
          <TouchableOpacity key={member.name} style={styles.memberCard} activeOpacity={0.8}>
            <View style={[styles.memberAvatar, { backgroundColor: member.color + '20' }]}>
              <Text style={styles.memberEmoji}>{member.emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.memberName}>{member.name}</Text>
              <Text style={styles.memberRole}>{member.role}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        ))}

        {/* Calendar */}
        {tab === 'calendar' && (
          <>
            <Text style={styles.dateHeader}>Bugun — 22 aprel, 2026</Text>
            {EVENTS.map((event) => (
              <View key={event.title} style={styles.eventCard}>
                <View style={[styles.eventDot, { backgroundColor: event.color }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  <Text style={styles.eventTime}>{event.time}</Text>
                </View>
                <Ionicons name="time-outline" size={16} color={COLORS.textMuted} />
              </View>
            ))}
          </>
        )}

        {/* Add button */}
        <TouchableOpacity style={styles.addBtn} activeOpacity={0.85}>
          <LinearGradient colors={COLORS.gradientOila} style={styles.addBtnGrad}>
            <Ionicons name="add" size={24} color="white" />
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: SPACING.lg },
  hero: { borderRadius: RADIUS.lg, padding: SPACING.xxl, marginBottom: SPACING.xl },
  heroBadge: {
    fontSize: FONTS.bodyXs, fontWeight: '600', color: 'rgba(255,255,255,.8)',
    backgroundColor: 'rgba(255,255,255,.15)', alignSelf: 'flex-start',
    paddingHorizontal: SPACING.md, paddingVertical: 4, borderRadius: RADIUS.full, marginBottom: SPACING.sm,
  },
  heroTitle: { fontSize: FONTS.h1, fontWeight: '800', color: 'white', marginBottom: SPACING.md },
  heroStats: { flexDirection: 'row', gap: SPACING.md },
  heroStat: {
    backgroundColor: 'rgba(255,255,255,.12)', borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm,
  },
  heroStatValue: { fontSize: FONTS.h3, fontWeight: '800', color: 'white' },
  heroStatLabel: { fontSize: FONTS.bodyXs, color: 'rgba(255,255,255,.7)' },

  tabs: {
    flexDirection: 'row', backgroundColor: '#f3f4f6', borderRadius: RADIUS.md,
    padding: 4, marginBottom: SPACING.lg,
  },
  tab: { flex: 1, paddingVertical: SPACING.sm, borderRadius: RADIUS.sm, alignItems: 'center' },
  tabActive: { backgroundColor: 'white', ...SHADOWS.sm },
  tabText: { fontSize: FONTS.bodySm, fontWeight: '600', color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.oila },

  memberCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.card, borderRadius: RADIUS.md, padding: SPACING.lg,
    marginBottom: SPACING.sm, ...SHADOWS.sm,
  },
  memberAvatar: {
    width: 48, height: 48, borderRadius: RADIUS.full,
    justifyContent: 'center', alignItems: 'center',
  },
  memberEmoji: { fontSize: 22 },
  memberName: { fontSize: FONTS.body, fontWeight: '700', color: COLORS.text },
  memberRole: { fontSize: FONTS.bodyXs, color: COLORS.textSecondary, marginTop: 2 },

  dateHeader: {
    fontSize: FONTS.body, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md,
  },
  eventCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.card, borderRadius: RADIUS.md, padding: SPACING.lg,
    marginBottom: SPACING.sm, ...SHADOWS.sm,
  },
  eventDot: { width: 8, height: 8, borderRadius: 4 },
  eventTitle: { fontSize: FONTS.body, fontWeight: '600', color: COLORS.text },
  eventTime: { fontSize: FONTS.bodyXs, color: COLORS.textSecondary, marginTop: 2 },

  addBtn: { alignItems: 'center', marginTop: SPACING.xl },
  addBtnGrad: {
    width: 56, height: 56, borderRadius: 28,
    justifyContent: 'center', alignItems: 'center', ...SHADOWS.lg,
  },
});
