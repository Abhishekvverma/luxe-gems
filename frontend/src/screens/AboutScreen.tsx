import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../theme/ThemeContext";
import { Fonts } from "../constants/fonts";

export default function AboutScreen() {
  const navigation = useNavigation();
  const { colors, theme } = useTheme();

  const brandValues = [
    {
      icon: "ribbon-outline",
      title: "916 BIS Hallmark",
      desc: "Every single speck of gold used in Swarnika jewelry is 100% hallmarked, certifying its exact purity index (22 Karat or 18 Karat).",
    },
    {
      icon: "diamond-outline",
      title: "Ethical Diamonds",
      desc: "We exclusively source conflict-free diamonds certified by top laboratories (GIA and IGI) for unmatched cut and clarity.",
    },
    {
      icon: "hammer-outline",
      title: "Generational Artistry",
      desc: "Our jewelry is forged by heritage karigars (artisans) who carry down generations of ancient filigree and temple carving methods.",
    },
    {
      icon: "shield-checkmark-outline",
      title: "Complete Insurance",
      desc: "We guard every single parcel door-to-door with leading secure logistics, ensuring zero-risk delivery for precious cargo.",
    },
  ];

  const milestones = [
    { count: "50+", label: "Master Karigars" },
    { count: "22K", label: "Purity Index" },
    { count: "10K+", label: "Happy Brides" },
    { count: "100%", label: "BIS Certified" },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === "dark" ? "light-content" : "dark-content"} backgroundColor={colors.background} />

      {/* Header */}
      <View style={[styles.headerSection, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>ABOUT SWARNIKA</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Brand Banner Graphic or Logo Wrapper */}
        <View style={[styles.brandBanner, { backgroundColor: theme === "dark" ? "#1A0F11" : "#FAF6F6", borderColor: colors.primary + "30" }]}>
          <View style={[styles.logoContainer, { backgroundColor: "#60121F" }]}>
            <Image source={require("../assets/adaptive-icon.png")} style={styles.logoImage} resizeMode="contain" />
          </View>
          <Text style={[styles.brandTitle, { color: colors.text }]}>SWARNIKA</Text>
          <Text style={[styles.brandSubtitle, { color: colors.primary }]}>HERITAGE FINERY · PURE GOLD</Text>
        </View>

        {/* Narrative Heritage Story */}
        <View style={styles.narrativeSection}>
          <Text style={[styles.narrativeHeader, { color: colors.text }]}>The Legacy of Pure Devotion</Text>
          <Text style={[styles.narrativeText, { color: colors.textSecondary }]}>
            Swarnika was conceived from a sacred quest: to revive the legendary, meticulous craftsmanship of pure Indian bridal and fine jewelry. 
            We believe that an ornament is not a mere item of luxury. It is a living, breathing artifact of family legacy, carrying within it the stories of generations, blessings of elders, and the warmth of unions.
          </Text>
          <Text style={[styles.narrativeText, { color: colors.textSecondary }]}>
            Every custom necklace, royal choker, and diamond solitaire ring in our atelier is sculpted by hand under the guidance of generational goldsmiths, marrying classic grandeur with modern, minimalist sophistication.
          </Text>
        </View>

        {/* Luxury Brand Quote Block */}
        <View style={[styles.quoteCard, { borderColor: colors.primary }]}>
          <Text style={[styles.quoteText, { color: colors.text }]}>
            "Gold is the physical inheritance of memories and love. At Swarnika, we do not build for seasons; we forge forever."
          </Text>
          <Text style={[styles.quoteAuthor, { color: colors.primary }]}>— Swarnika Atelier</Text>
        </View>

        {/* Brand Values / Grid */}
        <Text style={[styles.sectionHeading, { color: colors.text }]}>Our Purity Assurances</Text>
        <View style={styles.valuesGrid}>
          {brandValues.map((val, idx) => (
            <View key={idx} style={[styles.valueCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.valIconBg, { backgroundColor: colors.primary + "12" }]}>
                <Ionicons name={val.icon as any} size={20} color={colors.primary} />
              </View>
              <Text style={[styles.valTitle, { color: colors.text }]}>{val.title}</Text>
              <Text style={[styles.valDesc, { color: colors.textSecondary }]}>{val.desc}</Text>
            </View>
          ))}
        </View>

        {/* Milestones Counter */}
        <View style={[styles.milestonesSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {milestones.map((m, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <View style={[styles.milestoneDivider, { backgroundColor: colors.border }]} />}
              <View style={styles.milestoneItem}>
                <Text style={[styles.milestoneCount, { color: colors.primary }]}>{m.count}</Text>
                <Text style={[styles.milestoneLabel, { color: colors.textSecondary }]}>{m.label}</Text>
              </View>
            </React.Fragment>
          ))}
        </View>

        <Text style={styles.copyrightText}>© 2026 Swarnika Private Ltd. All Rights Reserved.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 14,
    fontFamily: Fonts.bold,
    letterSpacing: 2,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  brandBanner: {
    borderRadius: 28,
    borderWidth: 1,
    paddingVertical: 32,
    paddingHorizontal: 20,
    alignItems: "center",
    marginBottom: 28,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    overflow: "hidden",
  },
  logoImage: {
    width: "100%",
    height: "100%",
  },
  brandTitle: {
    fontSize: 22,
    fontFamily: Fonts.bold,
    letterSpacing: 4,
    marginBottom: 6,
  },
  brandSubtitle: {
    fontSize: 10,
    fontFamily: Fonts.bold,
    letterSpacing: 2,
  },
  narrativeSection: {
    marginBottom: 24,
  },
  narrativeHeader: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    marginBottom: 12,
  },
  narrativeText: {
    fontSize: 13,
    lineHeight: 22,
    fontFamily: Fonts.regular,
    marginBottom: 12,
  },
  quoteCard: {
    borderRadius: 20,
    borderLeftWidth: 4,
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: "rgba(212, 175, 55, 0.05)",
    marginBottom: 28,
  },
  quoteText: {
    fontSize: 13,
    lineHeight: 22,
    fontFamily: Fonts.medium,
    fontStyle: "italic",
    marginBottom: 8,
  },
  quoteAuthor: {
    fontSize: 12,
    fontFamily: Fonts.bold,
    textAlign: "right",
  },
  sectionHeading: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  valuesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  valueCard: {
    width: "48%",
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  valIconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  valTitle: {
    fontSize: 13,
    fontFamily: Fonts.bold,
    marginBottom: 6,
  },
  valDesc: {
    fontSize: 11,
    lineHeight: 16,
    fontFamily: Fonts.regular,
  },
  milestonesSection: {
    flexDirection: "row",
    borderRadius: 24,
    borderWidth: 1,
    paddingVertical: 20,
    marginBottom: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 2,
  },
  milestoneItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  milestoneDivider: {
    width: 1,
    height: "50%",
    alignSelf: "center",
  },
  milestoneCount: {
    fontSize: 18,
    fontFamily: Fonts.bold,
    marginBottom: 4,
    textAlign: "center",
  },
  milestoneLabel: {
    fontSize: 9,
    fontFamily: Fonts.bold,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    textAlign: "center",
  },
  copyrightText: {
    textAlign: "center",
    fontSize: 11,
    color: "#999",
    fontFamily: Fonts.regular,
  },
});
