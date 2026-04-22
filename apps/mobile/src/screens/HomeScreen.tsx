/**
 * HomeScreen — Dashboard overview with module cards
 */
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, FONTS, SHADOWS } from '../theme';

const { width } = Dimensions.get('window');

interface ModuleCard {
  title: string;
  description: string;
  icon: string;
  gradient: [string, string, ...string[]];
  stats: string;
}

const MODULES: ModuleCard[] = [
  {
    title: "Sog'ayish yo'li",
    description: 'Qayta tiklanish va sog\'ayish bosqichlari',
    icon: 'compass',
    gradient: COLORS.gradientRecovery,
    stats: '5 bosqich',
  },
  {
    title: "Ta'lim",
    description: 'Onlayn kurslar va ta\'lim dasturlari',
    icon: 'school',
    gradient: COLORS.gradientPrimary,
    stats: '24 kurs',
  },
  {
    title: 'Ish joylari',
    description: 'Nogironlar uchun ish o\'rinlari',
    icon: 'business',
    gradient: ['#7c3aed', '#6d28d9'],
    stats: '156 vakansiya',
  },
  {
    title: 'Oila',
    description: 'Oila boshqaruvi va muloqot',
    icon: 'people',
    gradient: COLORS.gradientOila,
    stats: '4 a\'zo',
  },
  {
    title: 'Bolalar',
    description: 'Rivojlanish kuzatuvi va terapiya',
    icon: 'happy',
    gradient: COLORS.gradientBolalar,
    stats: '50% bajarildi',
  },
  {
    title: 'Mentor',
    description: 'AI hayot murabbiy va maqsadlar',
    icon: 'sparkles',
    gradient: COLORS.gradientMentor,
    stats: '3 faol maqsad',
  },
];

export function HomeScreen() {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Xayrli tong' : hour < 18 ? 'Xayrli kun' : 'Xayrli kech';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting}! 👋</Text>
            <Text style={styles.subtitle}>IMKON platformasiga xush kelibsiz</Text>
          </View>
          <TouchableOpacity style={styles.notifBtn}>
            <Ionicons name="notifications-outline" size={22} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>7</Text>
            <Text style={styles.statLabel}>Kun streak</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>68%</Text>
            <Text style={styles.statLabel}>Progress</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>Yutuqlar</Text>
          </View>
        </View>

        {/* Quick Action */}
        <TouchableOpacity activeOpacity={0.8}>
          <LinearGradient
            colors={COLORS.gradientMentor}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.quickAction}
          >
            <Ionicons name="sunny" size={24} color="white" />
            <View style={{ flex: 1 }}>
              <Text style={styles.quickActionTitle}>Kundalik tekshiruv</Text>
              <Text style={styles.quickActionSub}>Bugungi kayfiyatingizni yozib qo'ying</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.7)" />
          </LinearGradient>
        </TouchableOpacity>

        {/* Module Grid */}
        <Text style={styles.sectionTitle}>Modullar</Text>
        <View style={styles.moduleGrid}>
          {MODULES.map((mod) => (
            <TouchableOpacity key={mod.title} style={styles.moduleCard} activeOpacity={0.85}>
              <LinearGradient
                colors={mod.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.moduleIcon}
              >
                <Ionicons name={mod.icon as any} size={22} color="white" />
              </LinearGradient>
              <Text style={styles.moduleTitle}>{mod.title}</Text>
              <Text style={styles.moduleDesc} numberOfLines={2}>{mod.description}</Text>
              <View style={styles.moduleFooter}>
                <Text style={styles.moduleStats}>{mod.stats}</Text>
                <Ionicons name="arrow-forward" size={14} color={COLORS.primary} />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: SPACING.lg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  greeting: { fontSize: FONTS.h2, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: FONTS.bodySm, color: COLORS.textSecondary, marginTop: 2 },
  notifBtn: {
    width: 40, height: 40, borderRadius: RADIUS.md,
    backgroundColor: COLORS.card, justifyContent: 'center', alignItems: 'center',
    ...SHADOWS.sm,
  },

  statsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.xl },
  statCard: {
    flex: 1, backgroundColor: COLORS.card, borderRadius: RADIUS.lg,
    padding: SPACING.lg, alignItems: 'center', ...SHADOWS.sm,
  },
  statValue: { fontSize: FONTS.h2, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: FONTS.bodyXs, color: COLORS.textSecondary, marginTop: 2 },

  quickAction: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.xxl,
  },
  quickActionTitle: { color: 'white', fontWeight: '700', fontSize: FONTS.body },
  quickActionSub: { color: 'rgba(255,255,255,0.8)', fontSize: FONTS.bodyXs, marginTop: 2 },

  sectionTitle: {
    fontSize: FONTS.h3, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md,
  },
  moduleGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm,
  },
  moduleCard: {
    width: (width - SPACING.lg * 2 - SPACING.sm) / 2,
    backgroundColor: COLORS.card, borderRadius: RADIUS.lg,
    padding: SPACING.lg, ...SHADOWS.sm,
  },
  moduleIcon: {
    width: 44, height: 44, borderRadius: RADIUS.md,
    justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.sm,
  },
  moduleTitle: { fontSize: FONTS.h4, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  moduleDesc: { fontSize: FONTS.bodyXs, color: COLORS.textSecondary, lineHeight: 16, marginBottom: SPACING.sm },
  moduleFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: '#f3f4f6',
  },
  moduleStats: { fontSize: FONTS.bodyXs, fontWeight: '600', color: COLORS.primary },
});
