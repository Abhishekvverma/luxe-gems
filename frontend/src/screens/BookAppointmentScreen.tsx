import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  StatusBar,
  Dimensions,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/type";
import { useTheme } from "../theme/ThemeContext";
import { Fonts } from "../constants/fonts";
import { useAppSelector } from "../store/hooks";
import { createBooking } from "../firebase/firestore";

const { width } = Dimensions.get("window");

type Props = NativeStackScreenProps<RootStackParamList, "BookAppointment">;

// Showroom constants for Swarnika showrooms
const SHOWROOMS = [
  "Connaught Place Showroom, New Delhi",
  "Bandra West Boutique, Mumbai",
  "Indiranagar Experience Center, Bangalore",
  "Jubilee Hills Flagship, Hyderabad",
];

// Available hourly timeslots
const TIMESLOTS = [
  "10:30 AM",
  "11:45 AM",
  "01:00 PM",
  "02:15 PM",
  "03:30 PM",
  "04:45 PM",
  "06:00 PM",
  "07:15 PM",
];

export default function BookAppointmentScreen({ route, navigation }: Props) {
  const { product, defaultType } = route.params;
  const { colors, theme } = useTheme();
  const { user } = useAppSelector((state) => state.auth);

  // Form States
  const [bookingType, setBookingType] = useState<"in_store" | "video_consult" | "home_try_on" | "reserve_hold">(
    defaultType || "in_store"
  );
  
  // Date selection states (Generate next 7 days list)
  const [datesList, setDatesList] = useState<{ dayName: string; dayNum: string; fullDate: Date }[]>([]);
  const [selectedDateIndex, setSelectedDateIndex] = useState(1); // Default to tomorrow
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(TIMESLOTS[1]);
  
  // Custom type specific states
  const [storeLocation, setStoreLocation] = useState(SHOWROOMS[0]);
  const [addressName, setAddressName] = useState("");
  const [addressPhone, setAddressPhone] = useState("");
  const [addressText, setAddressText] = useState("");
  const [addressCity, setAddressCity] = useState("");
  const [notes, setNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Generate days on mount
  useEffect(() => {
    const list = [];
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      list.push({
        dayName: days[d.getDay()],
        dayNum: String(d.getDate()).padStart(2, "0"),
        fullDate: d,
      });
    }
    setDatesList(list);
  }, []);

  const depositAmount = product.price ? Math.round(product.price * 0.1) : 5000; // 10% deposit

  const handleBookingConfirm = async () => {
    if (!user) {
      Alert.alert("Authentication Required", "Please sign in to book an experience.");
      return;
    }

    // Validation
    if (bookingType === "home_try_on") {
      if (!addressName.trim() || !addressPhone.trim() || !addressText.trim() || !addressCity.trim()) {
        Alert.alert("Missing Details", "Please fill in all home try-on address details.");
        return;
      }
      if (addressPhone.trim().length < 10) {
        Alert.alert("Invalid Phone", "Please enter a valid 10-digit mobile number.");
        return;
      }
    }

    setIsSubmitting(true);

    const bookingDate = datesList[selectedDateIndex]?.fullDate || new Date();
    // Parse time to combine with date
    const [timeStr, ampm] = selectedTimeSlot.split(" ");
    let [hours, minutes] = timeStr.split(":").map(Number);
    if (ampm === "PM" && hours !== 12) hours += 12;
    if (ampm === "AM" && hours === 12) hours = 0;
    bookingDate.setHours(hours, minutes, 0, 0);

    const bookingPayload: any = {
      userId: user.uid,
      productId: product.id || "",
      productName: product.name,
      productImage: product.image,
      productPrice: product.price,
      bookingType,
      dateTime: bookingDate.toISOString(),
      status: "pending",
      notes: notes.trim(),
    };

    if (bookingType === "in_store") {
      bookingPayload.storeLocation = storeLocation;
    } else if (bookingType === "home_try_on") {
      bookingPayload.addressDetails = {
        name: addressName.trim(),
        phone: addressPhone.trim(),
        address: addressText.trim(),
        city: addressCity.trim(),
      };
    } else if (bookingType === "reserve_hold") {
      bookingPayload.depositPaid = true;
      bookingPayload.depositAmount = depositAmount;
      bookingPayload.razorpayOrderId = "order_mock_" + Math.random().toString(36).substr(2, 9);
      bookingPayload.razorpayPaymentId = "pay_mock_" + Math.random().toString(36).substr(2, 9);
    }

    if (bookingType === "reserve_hold") {
      // Simulate Payment flow for reserve
      Alert.alert(
        "Simulated Reservation Payment",
        `Complete deposit payment of ₹${depositAmount.toLocaleString()} to lock this design?\n(10% refundable security deposit)`,
        [
          {
            text: "Cancel",
            style: "cancel",
            onPress: () => setIsSubmitting(false),
          },
          {
            text: "Pay Successfully",
            onPress: async () => {
              try {
                await createBooking(bookingPayload);
                Alert.alert(
                  "Design Reserved! 🔒✨",
                  `Your deposit of ₹${depositAmount.toLocaleString()} has been captured. The design is locked for you for 48 hours.`,
                  [
                    {
                      text: "View My Bookings",
                      onPress: () => {
                        navigation.navigate("BookingHistory");
                      },
                    },
                  ]
                );
              } catch (err: any) {
                Alert.alert("Reservation Failed", err.message || "An error occurred.");
              } finally {
                setIsSubmitting(false);
              }
            },
          },
        ]
      );
    } else {
      // Direct Booking save
      try {
        await createBooking(bookingPayload);
        let title = "Booking Confirmed! 📅✨";
        let message = `Your virtual consultation has been scheduled. An advisor will contact you shortly.`;
        if (bookingType === "in_store") {
          message = `Your appointment at ${storeLocation} is scheduled. See you soon!`;
        } else if (bookingType === "home_try_on") {
          message = `Boutique try-on is scheduled. Our representative will bring the jewelry to your address.`;
        }

        Alert.alert(title, message, [
          {
            text: "View Appointments",
            onPress: () => {
              navigation.navigate("BookingHistory");
            },
          },
        ]);
      } catch (err: any) {
        Alert.alert("Booking Failed", err.message || "Could not complete booking. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === "dark" ? "light-content" : "dark-content"} backgroundColor={colors.background} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>BOOK EXPERIENCE</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Type pills selector */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>EXPERIENCE TYPE</Text>
        <View style={styles.typeRow}>
          {[
            { id: "in_store", label: "In-Store", icon: "storefront-outline" },
            { id: "video_consult", label: "Video Call", icon: "videocam-outline" },
            { id: "home_try_on", label: "Home Try-on", icon: "home-outline" },
            { id: "reserve_hold", label: "Reserve & Hold", icon: "lock-closed-outline" },
          ].map((type) => {
            const active = bookingType === type.id;
            return (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.typePill,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setBookingType(type.id as any)}
              >
                <Ionicons name={type.icon as any} size={15} color={active ? colors.background : colors.textSecondary} />
                <Text style={[styles.typePillText, { color: active ? colors.background : colors.text }]}>
                  {type.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Date Selector */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>SELECT DATE</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.datesScroll}>
          {datesList.map((item, idx) => {
            const active = selectedDateIndex === idx;
            return (
              <TouchableOpacity
                key={idx}
                style={[
                  styles.dateCard,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setSelectedDateIndex(idx)}
              >
                <Text style={[styles.dateDayName, { color: active ? colors.background : colors.textSecondary }]}>
                  {item.dayName}
                </Text>
                <Text style={[styles.dateDayNum, { color: active ? colors.background : colors.text }]}>
                  {item.dayNum}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Time slots Selector */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>SELECT TIMESLOT</Text>
        <View style={styles.timesGrid}>
          {TIMESLOTS.map((slot) => {
            const active = selectedTimeSlot === slot;
            return (
              <TouchableOpacity
                key={slot}
                style={[
                  styles.timeSlotBtn,
                  {
                    backgroundColor: active ? colors.text : colors.card,
                    borderColor: active ? colors.text : colors.border,
                  },
                ]}
                onPress={() => setSelectedTimeSlot(slot)}
              >
                <Text style={[styles.timeSlotText, { color: active ? colors.background : colors.text }]}>
                  {slot}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Conditional Configurations */}
        {bookingType === "in_store" && (
          <View style={styles.configBlock}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>SELECT SHOWROOM</Text>
            {SHOWROOMS.map((room) => {
              const active = storeLocation === room;
              return (
                <TouchableOpacity
                  key={room}
                  style={[
                    styles.showroomCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setStoreLocation(room)}
                >
                  <Ionicons
                    name={active ? "radio-button-on" : "radio-button-off"}
                    size={18}
                    color={active ? colors.primary : colors.border}
                  />
                  <Text style={[styles.showroomText, { color: colors.text }]}>{room}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {bookingType === "home_try_on" && (
          <View style={styles.configBlock}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>CONCIERGE ADDRESS</Text>
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
              placeholder="Contact Person Name"
              placeholderTextColor={colors.textSecondary}
              value={addressName}
              onChangeText={setAddressName}
            />
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
              placeholder="Mobile Number"
              placeholderTextColor={colors.textSecondary}
              value={addressPhone}
              onChangeText={addressVal => setAddressPhone(addressVal)}
              keyboardType="phone-pad"
              maxLength={10}
            />
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
              placeholder="Full Address (House No, Building, Street)"
              placeholderTextColor={colors.textSecondary}
              value={addressText}
              onChangeText={setAddressText}
              multiline
            />
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
              placeholder="City / State"
              placeholderTextColor={colors.textSecondary}
              value={addressCity}
              onChangeText={setAddressCity}
            />
          </View>
        )}

        {bookingType === "reserve_hold" && (
          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.infoTitleRow}>
              <Ionicons name="shield-checkmark" size={20} color={colors.primary} />
              <Text style={[styles.infoCardTitle, { color: colors.text }]}>RESERVATION DETAILS</Text>
            </View>
            <Text style={[styles.infoCardText, { color: colors.textSecondary }]}>
              Locking down this design holds the inventory item for 48 hours, ensuring it isn't purchased by another client.
            </Text>
            <View style={[styles.infoDivider, { backgroundColor: colors.border }]} />
            <View style={styles.priceDetailRow}>
              <Text style={[styles.priceDetailLabel, { color: colors.textSecondary }]}>Product Price:</Text>
              <Text style={[styles.priceDetailVal, { color: colors.text }]}>₹{product.price?.toLocaleString()}</Text>
            </View>
            <View style={styles.priceDetailRow}>
              <Text style={[styles.priceDetailLabel, { color: colors.textSecondary }]}>Refundable Hold Deposit (10%):</Text>
              <Text style={[styles.priceDetailVal, { color: colors.primary }]}>₹{depositAmount.toLocaleString()}</Text>
            </View>
            <Text style={[styles.disclaimerText, { color: colors.textSecondary }]}>
              * If you decide not to purchase the design, your security deposit will be refunded in full.
            </Text>
          </View>
        )}

        {/* Custom Notes */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>ADDITIONAL NOTES (OPTIONAL)</Text>
        <TextInput
          style={[
            styles.notesInput,
            { color: colors.text, borderColor: colors.border, backgroundColor: colors.card },
          ]}
          placeholder="Specify ring sizes, design changes, or special requests..."
          placeholderTextColor={colors.textSecondary}
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={4}
        />
      </ScrollView>

      {/* Place Booking Action Footer */}
      <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.confirmBtn, { backgroundColor: colors.text }, isSubmitting && { opacity: 0.6 }]}
          onPress={handleBookingConfirm}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color={colors.background} />
          ) : (
            <Text style={[styles.confirmBtnText, { color: colors.background }]}>
              {bookingType === "reserve_hold"
                ? `RESERVE DESIGN · ₹${depositAmount.toLocaleString()}`
                : "CONFIRM APPOINTMENT"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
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
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: Fonts.bold,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 12,
    marginTop: 18,
  },
  typeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  typePill: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  typePillText: {
    fontSize: 12,
    fontFamily: Fonts.bold,
  },
  datesScroll: {
    flexDirection: "row",
    marginBottom: 8,
  },
  dateCard: {
    width: 55,
    height: 70,
    borderRadius: 18,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  dateDayName: {
    fontSize: 10,
    fontFamily: Fonts.bold,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  dateDayNum: {
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
  timesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  timeSlotBtn: {
    width: (width - 60) / 3,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
  },
  timeSlotText: {
    fontSize: 12,
    fontFamily: Fonts.medium,
  },
  configBlock: {
    marginTop: 10,
  },
  showroomCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 10,
    gap: 12,
  },
  showroomText: {
    fontSize: 13,
    fontFamily: Fonts.medium,
    flex: 1,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    fontSize: 13,
    fontFamily: Fonts.regular,
  },
  notesInput: {
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    height: 100,
    textAlignVertical: "top",
    fontSize: 13,
    fontFamily: Fonts.regular,
  },
  infoCard: {
    borderWidth: 1.5,
    borderRadius: 20,
    padding: 18,
    marginTop: 10,
  },
  infoTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  infoCardTitle: {
    fontSize: 13,
    fontFamily: Fonts.bold,
    letterSpacing: 1,
  },
  infoCardText: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    lineHeight: 18,
    marginBottom: 12,
  },
  infoDivider: {
    height: 1,
    marginVertical: 6,
  },
  priceDetailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 4,
  },
  priceDetailLabel: {
    fontSize: 12,
    fontFamily: Fonts.medium,
  },
  priceDetailVal: {
    fontSize: 13,
    fontFamily: Fonts.bold,
  },
  disclaimerText: {
    fontSize: 10,
    fontFamily: Fonts.regular,
    fontStyle: "italic",
    marginTop: 10,
    lineHeight: 14,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
  },
  confirmBtn: {
    height: 54,
    borderRadius: 27,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  confirmBtnText: {
    fontSize: 12,
    fontFamily: Fonts.bold,
    letterSpacing: 1.5,
  },
});
