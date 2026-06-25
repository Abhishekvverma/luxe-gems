import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../theme/ThemeContext";
import { Fonts } from "../constants/fonts";

import { useAppSelector } from "../store/hooks";

export default function PrivacyPolicyScreen() {
  const navigation = useNavigation();
  const { colors, theme } = useTheme();
  const { config } = useAppSelector((state) => state.store);

  const sections = [
    {
      icon: "person-outline",
      title: "1. Information We Collect",
      content:
        "To provide a truly bespoke experience, we collect basic profile details (your name, email address, phone number) and shipping information. This ensures your hand-picked luxury items reach you exactly where you desire.",
    },
    {
      icon: "card-outline",
      title: "2. Secure Transactions",
      content:
        `Your financial security is paramount. All credit/debit card, UPI, and bank transactions are processed through highly secure, encrypted pathways governed by Razorpay and Firebase Auth. ${config.shopName} does not store any raw credit card numbers or pin details.`,
    },
    {
      icon: "shield-checkmark-outline",
      title: "3. Trust & Purity Assurances",
      content:
        "We verify your billing coordinates against certified transaction protocols to prevent credit fraud. Purity certificate IDs (including BIS Hallmark codes) linked to your purchases are stored securely in your digital order catalog.",
    },
    {
      icon: "airplane-outline",
      title: "4. Insured Deliveries & Partners",
      content:
        "Because precious metals and diamonds require extreme care, we share your shipping details exclusively with certified, high-security logistics companies. They require signature confirmation and physical ID matching upon delivery.",
    },
    {
      icon: "settings-outline",
      title: "5. Your Privacy Controls",
      content:
        "You hold full ownership of your data. At any time, you can edit your profile details, delete saved addresses, or ask our concierge team to permanently remove your records from our databases, except for transactional history required by law.",
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === "dark" ? "light-content" : "dark-content"} backgroundColor={colors.background} />

      {/* Header */}
      <View style={[styles.headerSection, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>PRIVACY POLICY</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Intro Premium Banner */}
        <View style={[styles.introBanner, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="lock-closed" size={32} color={colors.primary} style={styles.introIcon} />
          <Text style={[styles.introTitle, { color: colors.text }]}>Your Trust is Our Heritage</Text>
          <Text style={[styles.introSubtitle, { color: colors.textSecondary }]}>
            At {config.shopName}, we hold your trust and personal privacy with the same reverence as the fine gold we craft. 
            We protect your data using industry-leading security and encryption.
          </Text>
        </View>

        {/* Policy Sections */}
        {sections.map((section, index) => (
          <View key={index} style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <View style={[styles.iconContainer, { backgroundColor: colors.primary + "1A" }]}>
                <Ionicons name={section.icon as any} size={18} color={colors.primary} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{section.title}</Text>
            </View>
            <Text style={[styles.sectionText, { color: colors.textSecondary }]}>{section.content}</Text>
          </View>
        ))}

        {/* Contact Support info */}
        <View style={[styles.supportBox, { backgroundColor: theme === "dark" ? "#241818" : "#FCFBFA", borderColor: colors.primary + "30" }]}>
          <Text style={[styles.supportTitle, { color: colors.text }]}>Privacy Concierge</Text>
          <Text style={[styles.supportText, { color: colors.textSecondary }]}>
            If you have questions about our privacy guidelines, or wish to request data removal, contact our dedicated security team:
          </Text>
          <View style={styles.contactRow}>
            <Ionicons name="mail" size={14} color={colors.primary} />
            <Text style={[styles.contactLink, { color: colors.text }]}> {config.contactEmail}</Text>
          </View>
          <View style={styles.contactRow}>
            <Ionicons name="call" size={14} color={colors.primary} />
            <Text style={[styles.contactLink, { color: colors.text }]}> {config.contactPhone}</Text>
          </View>
        </View>

        <Text style={styles.lastUpdatedText}>Last updated: May 30, 2026</Text>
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
  introBanner: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  introIcon: {
    marginBottom: 12,
  },
  introTitle: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    letterSpacing: 0.5,
    marginBottom: 8,
    textAlign: "center",
  },
  introSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    fontFamily: Fonts.regular,
  },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.01,
    shadowRadius: 6,
    elevation: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: Fonts.bold,
  },
  sectionText: {
    fontSize: 13,
    lineHeight: 22,
    fontFamily: Fonts.regular,
  },
  supportBox: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    marginTop: 10,
    marginBottom: 24,
  },
  supportTitle: {
    fontSize: 14,
    fontFamily: Fonts.bold,
    marginBottom: 8,
  },
  supportText: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: Fonts.regular,
    marginBottom: 16,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  contactLink: {
    fontSize: 13,
    fontFamily: Fonts.medium,
  },
  lastUpdatedText: {
    textAlign: "center",
    fontSize: 11,
    color: "#999",
    fontFamily: Fonts.regular,
  },
});
