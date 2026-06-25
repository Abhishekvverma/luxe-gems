import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import { useTheme } from "../theme/ThemeContext";
import { Fonts } from "../constants/fonts";
import { useAppSelector } from "../store/hooks";
import { getUserBookings, cancelBooking } from "../firebase/firestore";
import { Booking } from "../firebase/types";

type Props = NativeStackScreenProps<RootStackParamList, "BookingHistory">;

export default function BookingHistoryScreen({ navigation }: Props) {
  const { colors, theme } = useTheme();
  const { user } = useAppSelector((state) => state.auth);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchBookings = async (showLoader = true) => {
    if (!user) return;
    if (showLoader) setIsLoading(true);
    try {
      const data = await getUserBookings(user.uid);
      setBookings(data);
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
      Alert.alert("Error", "We could not load your appointments. Please try again.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user]);

  const handleCancel = (bookingId: string) => {
    Alert.alert(
      "Cancel Appointment",
      "Are you sure you want to cancel this appointment/reservation request?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            try {
              await cancelBooking(bookingId);
              // Update local state to save load
              setBookings((prev) =>
                prev.map((b) => (b.id === bookingId ? { ...b, status: "cancelled" } : b))
              );
              Alert.alert("Success", "Appointment cancelled successfully.");
            } catch (err: any) {
              Alert.alert("Cancellation Failed", err.message || "An error occurred.");
            }
          },
        },
      ]
    );
  };

  const getBookingTypeMeta = (type: Booking["bookingType"]) => {
    switch (type) {
      case "in_store":
        return { label: "In-Store Try-on", color: "#2E7D32", bg: "rgba(46, 125, 50, 0.08)", icon: "storefront-outline" };
      case "video_consult":
        return { label: "Video Consult", color: "#8E44AD", bg: "rgba(142, 68, 173, 0.08)", icon: "videocam-outline" };
      case "home_try_on":
        return { label: "Home Try-on", color: "#2980B9", bg: "rgba(41, 128, 185, 0.08)", icon: "home-outline" };
      case "reserve_hold":
        return { label: "Reserved & Held", color: "#D4AF37", bg: "rgba(212, 175, 55, 0.08)", icon: "lock-closed-outline" };
      default:
        return { label: "Consultation", color: "#7F8C8D", bg: "rgba(127, 140, 141, 0.08)", icon: "calendar-outline" };
    }
  };

  const getStatusColor = (status: Booking["status"]) => {
    switch (status) {
      case "confirmed":
        return { color: "#2E7D32", label: "Confirmed" };
      case "cancelled":
        return { color: "#C0392B", label: "Cancelled" };
      case "completed":
        return { color: "#7F8C8D", label: "Completed" };
      default:
        return { color: "#D4AF37", label: "Pending Approval" };
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoString;
    }
  };

  const renderBookingItem = ({ item }: { item: Booking }) => {
    const typeMeta = getBookingTypeMeta(item.bookingType);
    const statusMeta = getStatusColor(item.status);

    return (
      <View style={[styles.bookingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {/* Card Header (Product Info) */}
        <View style={styles.cardHeader}>
          {item.productImage ? (
            <Image source={{ uri: item.productImage }} style={styles.productThumb} />
          ) : (
            <View style={[styles.productThumbFallback, { backgroundColor: colors.background }]}>
              <Ionicons name="diamond" size={20} color={colors.primary} />
            </View>
          )}
          <View style={styles.productDetails}>
            <Text style={[styles.productName, { color: colors.text }]} numberOfLines={1}>
              {item.productName || "Custom Inquiry"}
            </Text>
            <View style={styles.badgeRow}>
              {/* Type Badge */}
              <View style={[styles.typeBadge, { backgroundColor: typeMeta.bg }]}>
                <Ionicons name={typeMeta.icon as any} size={11} color={typeMeta.color} />
                <Text style={[styles.typeBadgeText, { color: typeMeta.color }]}>{typeMeta.label}</Text>
              </View>

              {/* Status Badge */}
              <View style={[styles.statusBadge, { borderColor: statusMeta.color }]}>
                <View style={[styles.statusDot, { backgroundColor: statusMeta.color }]} />
                <Text style={[styles.statusBadgeText, { color: statusMeta.color }]}>
                  {statusMeta.label}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Card Body (Appointment parameters) */}
        <View style={styles.cardBody}>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.infoValText, { color: colors.text }]}>{formatDate(item.dateTime)}</Text>
          </View>

          {item.bookingType === "in_store" && item.storeLocation && (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
              <Text style={[styles.infoValText, { color: colors.text }]} numberOfLines={1}>
                {item.storeLocation}
              </Text>
            </View>
          )}

          {item.bookingType === "video_consult" && (
            <View style={styles.infoRow}>
              <Ionicons name="videocam-outline" size={16} color={colors.textSecondary} />
              {item.videoCallLink ? (
                <Text style={[styles.linkText, { color: colors.primary }]} numberOfLines={1}>
                  Join Meeting (Link Configured)
                </Text>
              ) : (
                <Text style={[styles.infoValText, { color: colors.textSecondary }]}>
                  Meeting link will be shared via SMS/Email
                </Text>
              )}
            </View>
          )}

          {item.bookingType === "home_try_on" && item.addressDetails && (
            <View style={styles.infoRow}>
              <Ionicons name="home-outline" size={16} color={colors.textSecondary} />
              <Text style={[styles.infoValText, { color: colors.text }]} numberOfLines={1}>
                {item.addressDetails.address}, {item.addressDetails.city}
              </Text>
            </View>
          )}

          {item.bookingType === "reserve_hold" && (
            <View style={styles.infoRow}>
              <Ionicons name="wallet-outline" size={16} color={colors.textSecondary} />
              <Text style={[styles.infoValText, { color: colors.text }]}>
                Hold Deposit Paid:{" "}
                <Text style={{ fontFamily: Fonts.bold, color: colors.primary }}>
                  ₹{(item.depositAmount || 0).toLocaleString()}
                </Text>
              </Text>
            </View>
          )}

          {item.notes ? (
            <View style={[styles.notesContainer, { backgroundColor: colors.background }]}>
              <Text style={[styles.notesLabel, { color: colors.textSecondary }]}>My Notes:</Text>
              <Text style={[styles.notesText, { color: colors.text }]} numberOfLines={2}>
                {item.notes}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Actions Footer */}
        {item.status === "pending" && (
          <View style={styles.cardFooter}>
            <TouchableOpacity
              style={[styles.cancelBtn, { borderColor: colors.border }]}
              onPress={() => handleCancel(item.id || "")}
            >
              <Text style={[styles.cancelBtnText, { color: colors.error }]}>Cancel Booking</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === "dark" ? "light-content" : "dark-content"} backgroundColor={colors.background} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>MY APPOINTMENTS</Text>
        <View style={{ width: 40 }} />
      </View>

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loaderText, { color: colors.textSecondary }]}>Loading bookings...</Text>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id || Math.random().toString()}
          renderItem={renderBookingItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => {
                setIsRefreshing(true);
                fetchBookings(false);
              }}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={[styles.emptyIconBg, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name="calendar-outline" size={42} color={colors.textSecondary} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No Bookings Yet</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Schedule showroom visits, home concierge visits, or virtual advice directly from product pages.
              </Text>
              <TouchableOpacity
                style={[styles.browseBtn, { backgroundColor: colors.text }]}
                onPress={() => navigation.navigate("MainTabs")}
              >
                <Text style={[styles.browseText, { color: colors.background }]}>BROWSE DESIGNS</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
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
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loaderText: {
    marginTop: 12,
    fontSize: 13,
    fontFamily: Fonts.medium,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  bookingCard: {
    borderWidth: 1.5,
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  productThumb: {
    width: 60,
    height: 60,
    borderRadius: 14,
    resizeMode: "cover",
  },
  productThumbFallback: {
    width: 60,
    height: 60,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  productDetails: {
    flex: 1,
    marginLeft: 14,
  },
  productName: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    marginBottom: 6,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  typeBadgeText: {
    fontSize: 9.5,
    fontFamily: Fonts.bold,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  statusBadgeText: {
    fontSize: 9,
    fontFamily: Fonts.bold,
  },
  divider: {
    height: 1,
    marginVertical: 14,
  },
  cardBody: {
    gap: 10,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  infoValText: {
    fontSize: 12.5,
    fontFamily: Fonts.medium,
    flex: 1,
  },
  linkText: {
    fontSize: 12.5,
    fontFamily: Fonts.bold,
    textDecorationLine: "underline",
    flex: 1,
  },
  notesContainer: {
    borderRadius: 14,
    padding: 12,
    marginTop: 4,
  },
  notesLabel: {
    fontSize: 10,
    fontFamily: Fonts.bold,
    letterSpacing: 0.5,
    marginBottom: 4,
    textTransform: "uppercase",
  },
  notesText: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    lineHeight: 18,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
    paddingTop: 12,
    marginTop: 14,
    alignItems: "flex-end",
  },
  cancelBtn: {
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  cancelBtnText: {
    fontSize: 11.5,
    fontFamily: Fonts.bold,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 80,
    paddingHorizontal: 30,
  },
  emptyIconBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: Fonts.regular,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
  browseBtn: {
    paddingHorizontal: 24,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  browseText: {
    fontSize: 11.5,
    fontFamily: Fonts.bold,
    letterSpacing: 1.5,
  },
});
