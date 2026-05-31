import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList, Product } from "../navigation/type";
import { db } from "../firebase/config";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { useAppSelector } from "../store/hooks";
import { useTheme } from "../theme/ThemeContext";
import { Fonts } from "../constants/fonts";

export default function OrderHistoryScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors, theme } = useTheme();
  const { user } = useAppSelector((state) => state.auth);
  
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      let ordersList: any[] = [];
      
      // Smart query attempt with index
      try {
        const q = query(
          collection(db, "orders"),
          where("userId", "==", user?.uid || ""),
          orderBy("createdAt", "desc")
        );
        const snapshot = await getDocs(q);
        ordersList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      } catch (indexError) {
        console.log("Index not created yet, falling back to simple query + in-memory sort:", indexError);
        const qSimple = query(
          collection(db, "orders"),
          where("userId", "==", user?.uid || "")
        );
        const snapshot = await getDocs(qSimple);
        ordersList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Sort in memory by createdAt descending
        ordersList.sort((a, b) => {
          const timeA = a.createdAt?.seconds || 0;
          const timeB = b.createdAt?.seconds || 0;
          return timeB - timeA;
        });
      }
      
      setOrders(ordersList);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "Just now";
    const date = new Date(timestamp.seconds * 1000);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "processing":
        return "#D4AF37"; // Luxurious Champagne Gold
      case "shipped":
        return "#2E86C1"; // Elegant Blue
      case "delivered":
        return colors.success || "#2E7D32"; // Success green
      default:
        return colors.textSecondary;
    }
  };

  const handleOrderAgain = (prod: any) => {
    const productToPass: Product = {
      id: prod.id || prod.productId || "",
      name: prod.name || "",
      price: prod.price || 0,
      image: prod.image || "",
      category: prod.category || "Jewelry",
      purity: prod.purity || "",
      weight: prod.weight || 0,
      makingCharges: prod.makingCharges || 0,
      stoneCharges: prod.stoneCharges || 0,
      totalPrice: prod.totalPrice || prod.price || 0,
      description: prod.description || "",
      gender: prod.gender || "",
    };
    navigation.navigate("ProductDetail", { product: productToPass });
  };

  const renderOrderItem = ({ item }: { item: any }) => {
    return (
      <View style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {/* Header */}
        <View style={[styles.cardHeader, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={[styles.orderIdLabel, { color: colors.textSecondary }]}>ORDER ID</Text>
            <Text style={[styles.orderIdValue, { color: colors.text }]}>{item.id.slice(0, 10).toUpperCase()}...</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={[styles.orderDate, { color: colors.textSecondary }]}>{formatDate(item.createdAt)}</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + "12" }]}>
              <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                {item.status ? item.status.toUpperCase() : "PROCESSING"}
              </Text>
            </View>
          </View>
        </View>

        {/* Product Items */}
        <View style={styles.productsList}>
          {item.items?.map((prod: any, idx: number) => (
            <View key={idx} style={[styles.productRow, idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border + "40", paddingTop: 12 }]}>
              <Image source={{ uri: prod.image }} style={styles.productImage} />
              <View style={styles.productDetails}>
                <Text style={[styles.productName, { color: colors.text }]} numberOfLines={1}>{prod.name}</Text>
                <Text style={[styles.productMeta, { color: colors.textSecondary }]}>
                  Quantity: {prod.quantity}  ·  Price: ₹{prod.price.toLocaleString()}
                </Text>
              </View>
              <TouchableOpacity 
                style={[styles.orderAgainBtn, { borderColor: colors.primary }]}
                onPress={() => handleOrderAgain(prod)}
              >
                <Ionicons name="refresh" size={12} color={colors.primary} />
                <Text style={[styles.orderAgainText, { color: colors.primary }]}>ORDER AGAIN</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Footer */}
        <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
          <View style={styles.paymentInfo}>
            <Ionicons name="card-outline" size={14} color={colors.textSecondary} />
            <Text style={[styles.paymentText, { color: colors.textSecondary }]}>
              {item.payment?.method === "COD" ? "Cash on Delivery" : "Online Verified"}
            </Text>
          </View>
          <Text style={[styles.grandTotal, { color: colors.text }]}>
            Total: <Text style={{ color: colors.primary }}>₹{item.total?.toLocaleString()}</Text>
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === "dark" ? "light-content" : "dark-content"} backgroundColor={colors.background} />
      
      {/* Header */}
      <View style={[styles.headerSection, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>ORDER HISTORY</Text>
        <TouchableOpacity onPress={fetchOrders} style={styles.refreshBtn}>
          <Ionicons name="refresh" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={[styles.emptyIconBg, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="bag-handle-outline" size={48} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>No Orders Placed Yet</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Explore our exquisite luxury fine gold, diamond, and bridal jewelry collections to place your first order.
          </Text>
          <TouchableOpacity 
            style={[styles.shopBtn, { backgroundColor: colors.text }]}
            onPress={() => navigation.navigate("MainTabs" as any)}
          >
            <Text style={[styles.shopBtnText, { color: colors.background }]}>START SHOPPING</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={renderOrderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  refreshBtn: {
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  emptyIconBg: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: Fonts.bold,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 30,
    fontFamily: Fonts.regular,
  },
  shopBtn: {
    height: 50,
    paddingHorizontal: 30,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  shopBtnText: {
    fontSize: 12,
    fontFamily: Fonts.bold,
    letterSpacing: 1.5,
  },
  listContent: {
    padding: 20,
  },
  orderCard: {
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
  },
  orderIdLabel: {
    fontSize: 9,
    fontFamily: Fonts.bold,
    letterSpacing: 1,
  },
  orderIdValue: {
    fontSize: 12,
    fontFamily: Fonts.bold,
    marginTop: 2,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  orderDate: {
    fontSize: 11,
    fontFamily: Fonts.regular,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 4,
  },
  statusText: {
    fontSize: 9,
    fontFamily: Fonts.bold,
    letterSpacing: 0.5,
  },
  productsList: {
    padding: 16,
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  productImage: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: "#F5F3EF",
  },
  productDetails: {
    flex: 1,
    marginLeft: 14,
  },
  productName: {
    fontSize: 13,
    fontFamily: Fonts.bold,
  },
  productMeta: {
    fontSize: 11,
    fontFamily: Fonts.regular,
    marginTop: 4,
  },
  orderAgainBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
    marginLeft: 10,
  },
  orderAgainText: {
    fontSize: 9,
    fontFamily: Fonts.bold,
    letterSpacing: 0.5,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderTopWidth: 1,
  },
  paymentInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  paymentText: {
    fontSize: 11,
    fontFamily: Fonts.medium,
    marginLeft: 6,
  },
  grandTotal: {
    fontSize: 14,
    fontFamily: Fonts.bold,
  },
});
