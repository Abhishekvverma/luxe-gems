import React, { useContext, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  StatusBar,
  Platform,
  NativeModules,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { RootStackParamList } from "../navigation/type";
import { db } from "../firebase/config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useTheme } from "../theme/ThemeContext";
import { Fonts } from "../constants/fonts";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { clearCart } from "../store/slices/cartSlice";
import Constants from "expo-constants";


let RazorpayCheckout: any;
try {
  RazorpayCheckout = require("react-native-razorpay").default;
} catch (e) {
  console.log("react-native-razorpay native module not available");
}

type Props = NativeStackScreenProps<RootStackParamList, "Checkout">;

export default function CheckoutScreen({ navigation }: Props) {
  const { colors, theme } = useTheme();
  const dispatch = useAppDispatch();
  const cart = useAppSelector((state) => state.cart.cart);
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const { user } = useAppSelector((state) => state.auth);
  const { config } = useAppSelector((state) => state.store);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "ONLINE">("ONLINE");
  const [isProcessing, setIsProcessing] = useState(false);

  // Focus states for input highlight rings
  const [isNameFocused, setIsNameFocused] = useState(false);
  const [isPhoneFocused, setIsPhoneFocused] = useState(false);
  const [isAddressFocused, setIsAddressFocused] = useState(false);
  const [isCityFocused, setIsCityFocused] = useState(false);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = subtotal > 0 ? 150 : 0; // Updated shipping to match standard INR context
  const total = subtotal + shippingFee;

  const saveOrderToFirestore = async (paymentDetails: any) => {
    const orderRef = collection(db, "orders");
    await addDoc(orderRef, {
      userId: user?.uid || "",
      items: cart,
      shippingDetails: {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
      },
      payment: paymentDetails,
      subtotal,
      shippingFee,
      total,
      status: "processing",
      createdAt: serverTimestamp(),
    });

    // Clear the local cart
    await dispatch(clearCart()).unwrap();

    // Navigate home and show success
    navigation.navigate("MainTabs");
    Alert.alert(
      "Order Placed Successfully! 🎉",
      paymentMethod === "ONLINE"
        ? "Your online payment was successful and the order has been placed."
        : "Your cash on delivery order has been placed successfully."
    );
  };

  const handlePlaceOrder = async () => {
    if (!name.trim() || !phone.trim() || !address.trim() || !city.trim()) {
      Alert.alert("Missing Details", "Please fill in all shipping fields.");
      return;
    }

    if (phone.trim().length < 10) {
      Alert.alert("Invalid Phone Number", "Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!user) {
      Alert.alert("Authentication Required", "Please log in to place an order.");
      return;
    }

    setIsProcessing(true);

    if (paymentMethod === "COD") {
      try {
        await saveOrderToFirestore({
          method: "COD",
          status: "pending",
          currency: "INR",
        });
      } catch (error: any) {
        console.error("Order error", error);
        Alert.alert("Order Failed", "We could not place your order. " + error.message);
      } finally {
        setIsProcessing(false);
      }
    } else {
      // ONLINE payment via Razorpay
      try {
        const razorpayKey = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_UHgABMfWhz9rxc";
        let apiUrl = process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000";

        // Auto-detect and substitute 'localhost' with the developer machine's actual LAN IP
        if (apiUrl.includes("localhost")) {
          const hostUri = Constants.expoConfig?.hostUri;
          const hostIp = hostUri ? hostUri.split(":")[0] : null;
          if (hostIp) {
            apiUrl = apiUrl.replace("localhost", hostIp);
          } else if (Platform.OS === "android") {
            apiUrl = apiUrl.replace("localhost", "10.0.2.2");
          }
        }

        console.log(`[Checkout] Fetching secure Razorpay Order from: ${apiUrl}/api/payment/order`);

        // 1. Create Order on the Backend
        const orderResponse = await fetch(`${apiUrl}/api/payment/order`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: total * 100, // Amount in paise
            currency: "INR",
          }),
        });

        if (!orderResponse.ok) {
          const errData = await orderResponse.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to create secure order on the server.");
        }

        const orderData = await orderResponse.json();
        const orderId = orderData.orderId;

        console.log(`[Checkout] Secure Order Created successfully: ${orderId}`);
        const isSimulatedOrder = orderId.startsWith("order_mock_");

        const razorpayOptions: any = {
          description: config.razorpayDescription,
          image: "https://i.imgur.com/3g7nmJC.png",
          currency: "INR",
          key: razorpayKey,
          amount: String(total * 100), // Razorpay expects amount in paise
          name: config.razorpayName,
          prefill: {
            email: user.email || "",
            contact: phone.trim(),
            name: name.trim(),
          },
          theme: { color: colors.primary },
        };

        if (!isSimulatedOrder) {
          razorpayOptions.order_id = orderId; // Pass the server-generated order ID for secure payment
        }

        if (Platform.OS === "web" || !RazorpayCheckout || !NativeModules.RazorpayCheckout) {
          // Fallback simulation for unsupported environments (web, pure Expo Go)
          Alert.alert(
            "Simulated Payment Gateway",
            `Proceed with a simulated test payment of ₹${total.toLocaleString()}?\n(Server Order ID: ${orderId})`,
            [
              {
                text: "Cancel Payment",
                style: "cancel",
                onPress: () => {
                  setIsProcessing(false);
                },
              },
              {
                text: "Pay Successfully",
                onPress: async () => {
                  try {
                    const simulatedPaymentId = "pay_mock_" + Math.random().toString(36).substr(2, 9);
                    await saveOrderToFirestore({
                      method: "Razorpay (Simulated)",
                      orderId: orderId,
                      paymentId: simulatedPaymentId,
                      status: "paid",
                      currency: "INR",
                    });
                  } catch (error: any) {
                    console.error("Order error", error);
                    Alert.alert("Order Failed", "We could not place your order. " + error.message);
                  } finally {
                    setIsProcessing(false);
                  }
                },
              },
            ]
          );
        } else {
          // Real Razorpay integration on native platforms
          RazorpayCheckout.open(razorpayOptions)
            .then(async (data: any) => {
              try {
                setIsProcessing(true);

                // If standard direct checkout was used (no order_id / signature)
                if (!data.razorpay_signature) {
                  console.log("[Checkout] Standard direct payment completed. Saving order directly...");
                  await saveOrderToFirestore({
                    method: "Razorpay",
                    paymentId: data.razorpay_payment_id,
                    status: "paid",
                    currency: "INR",
                  });
                  return;
                }

                console.log("[Checkout] Razorpay payment completed. Verifying signature on server...");

                // 2. Cryptographically Verify Signature on Backend
                const verifyResponse = await fetch(`${apiUrl}/api/payment/verify`, {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    razorpay_order_id: data.razorpay_order_id,
                    razorpay_payment_id: data.razorpay_payment_id,
                    razorpay_signature: data.razorpay_signature,
                  }),
                });

                const verifyData = await verifyResponse.json();

                if (verifyResponse.ok && verifyData.success) {
                  console.log("[Checkout] Signature verified successfully. Saving order to Firestore...");
                  await saveOrderToFirestore({
                    method: "Razorpay",
                    orderId: data.razorpay_order_id,
                    paymentId: data.razorpay_payment_id,
                    signature: data.razorpay_signature,
                    status: "paid",
                    currency: "INR",
                  });
                } else {
                  console.error("[Checkout] Signature verification failed:", verifyData.error);
                  Alert.alert(
                    "Payment Verification Failed",
                    "The transaction signature was invalid. Your order could not be placed securely."
                  );
                }
              } catch (error: any) {
                console.error("Order database save/verify error", error);
                Alert.alert(
                  "Verification Error",
                  "An error occurred while verifying your payment: " + error.message
                );
              } finally {
                setIsProcessing(false);
              }
            })
            .catch((error: any) => {
              console.error("Razorpay Error", error);
              Alert.alert("Payment Cancelled", error.description || "The payment transaction was cancelled.");
              setIsProcessing(false);
            });
        }
      } catch (error: any) {
        console.error("Payment initiation error", error);
        Alert.alert("Payment Failed", error.message || "Could not initiate payment. Please try again.");
        setIsProcessing(false);
      }
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === "dark" ? "light-content" : "dark-content"} backgroundColor={colors.background} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>CHECKOUT</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollContent}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Shipping Information</Text>

        <View style={styles.formGroup}>
          <TextInput
            style={[
              styles.input,
              {
                color: colors.text,
                borderColor: isNameFocused ? colors.primary : colors.border,
                backgroundColor: colors.card,
              }
            ]}
            placeholder="Full Name"
            placeholderTextColor={colors.textSecondary}
            value={name}
            onChangeText={setName}
            onFocus={() => setIsNameFocused(true)}
            onBlur={() => setIsNameFocused(false)}
          />

          <TextInput
            style={[
              styles.input,
              {
                color: colors.text,
                borderColor: isPhoneFocused ? colors.primary : colors.border,
                backgroundColor: colors.card,
              }
            ]}
            placeholder="Mobile Number"
            placeholderTextColor={colors.textSecondary}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={10}
            onFocus={() => setIsPhoneFocused(true)}
            onBlur={() => setIsPhoneFocused(false)}
          />

          <TextInput
            style={[
              styles.input,
              {
                color: colors.text,
                borderColor: isAddressFocused ? colors.primary : colors.border,
                backgroundColor: colors.card,
              }
            ]}
            placeholder="Shipping Address"
            placeholderTextColor={colors.textSecondary}
            value={address}
            onChangeText={setAddress}
            onFocus={() => setIsAddressFocused(true)}
            onBlur={() => setIsAddressFocused(false)}
          />

          <TextInput
            style={[
              styles.input,
              {
                color: colors.text,
                borderColor: isCityFocused ? colors.primary : colors.border,
                backgroundColor: colors.card,
              }
            ]}
            placeholder="City"
            placeholderTextColor={colors.textSecondary}
            value={city}
            onChangeText={setCity}
            onFocus={() => setIsCityFocused(true)}
            onBlur={() => setIsCityFocused(false)}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Payment Method</Text>

        <TouchableOpacity
          style={[
            styles.paymentMethod,
            {
              backgroundColor: colors.card,
              borderColor: paymentMethod === "ONLINE" ? colors.primary : colors.border,
            },
          ]}
          onPress={() => setPaymentMethod("ONLINE")}
          activeOpacity={0.8}
        >
          <Ionicons name="card-outline" size={22} color={paymentMethod === "ONLINE" ? colors.primary : colors.textSecondary} />
          <Text style={[styles.paymentText, { color: colors.text }]}>Online Payment (UPI/Card/NetBanking)</Text>
          <Ionicons
            name={paymentMethod === "ONLINE" ? "checkmark-circle" : "ellipse-outline"}
            size={22}
            color={paymentMethod === "ONLINE" ? colors.primary : colors.border}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.paymentMethod,
            {
              backgroundColor: colors.card,
              borderColor: paymentMethod === "COD" ? colors.primary : colors.border,
              marginTop: -4,
            },
          ]}
          onPress={() => setPaymentMethod("COD")}
          activeOpacity={0.8}
        >
          <Ionicons name="cash-outline" size={22} color={paymentMethod === "COD" ? colors.primary : colors.textSecondary} />
          <Text style={[styles.paymentText, { color: colors.text }]}>Cash on Delivery (COD)</Text>
          <Ionicons
            name={paymentMethod === "COD" ? "checkmark-circle" : "ellipse-outline"}
            size={22}
            color={paymentMethod === "COD" ? colors.primary : colors.border}
          />
        </TouchableOpacity>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Order Summary</Text>
        <View style={[styles.summaryBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Items ({totalItems}):</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>₹{subtotal.toLocaleString()}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Shipping & Insurance:</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {shippingFee > 0 ? `₹${shippingFee}` : "FREE"}
            </Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Grand Total:</Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>₹{total.toLocaleString()}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Footer Place Order Button */}
      <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[
            styles.placeOrderButton,
            { backgroundColor: colors.text },
            (isProcessing || cart.length === 0) && { opacity: 0.6 }
          ]}
          onPress={handlePlaceOrder}
          disabled={isProcessing || cart.length === 0}
          activeOpacity={0.9}
        >
          {isProcessing ? (
            <ActivityIndicator color={colors.background} />
          ) : (
            <Text style={[styles.placeOrderText, { color: colors.background }]}>
              PLACE ORDER · ₹{total.toLocaleString()}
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
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: Fonts.bold,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 16,
    marginTop: 12,
  },
  formGroup: {
    marginBottom: 24,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
    fontSize: 14,
    fontFamily: Fonts.regular,
  },
  paymentMethod: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    padding: 18,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  paymentText: {
    flex: 1,
    marginLeft: 14,
    fontSize: 14,
    fontFamily: Fonts.bold,
    letterSpacing: 0.5,
  },
  summaryBox: {
    borderWidth: 1,
    padding: 20,
    borderRadius: 24,
    marginBottom: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 13,
    fontFamily: Fonts.medium,
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: Fonts.bold,
  },
  totalRow: {
    borderTopWidth: 1,
    paddingTop: 14,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 15,
    fontFamily: Fonts.bold,
  },
  totalValue: {
    fontSize: 18,
    fontFamily: Fonts.bold,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
  },
  placeOrderButton: {
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  placeOrderText: {
    fontSize: 13,
    fontFamily: Fonts.bold,
    letterSpacing: 1.5,
  },
});
