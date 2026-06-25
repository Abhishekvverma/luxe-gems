import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  setDoc,
  doc,
  serverTimestamp,
  query,
  where,
  getCountFromServer,
  getDoc,
  orderBy
} from "firebase/firestore";
import app  from "./config";
import { Product, Order, Category, Banner, UserProfile, Booking, ShopConfig } from "./types";

const db = getFirestore(app);

// Get Products
export const getProducts = async (): Promise<Product[]> => {
  const snapshot = await getDocs(collection(db, "products"));

  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
};

// Add Order
export const createOrder = async (order: Order): Promise<void> => {
  await addDoc(collection(db, "orders"), {
    ...order,
    createdAt: serverTimestamp(),
  });
};

export const getCategories = async (): Promise<Category[]> => {
  const snapshot = await getDocs(collection(db, "categories"));
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Category[];
};

export const getBanners = async (): Promise<Banner[]> => {
  const snapshot = await getDocs(collection(db, "banners"));
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Banner[];
};

export const createUserProfile = async (userId: string, data: Partial<UserProfile>): Promise<void> => {
  await setDoc(doc(db, "users", userId), {
    ...data,
    role: "user",
    createdAt: serverTimestamp(),
  });
};

export const updateUserPushToken = async (userId: string, pushToken: string): Promise<void> => {
  await setDoc(doc(db, "users", userId), {
    pushToken,
  }, { merge: true });
};

// Get User Orders Count
export const getUserOrdersCount = async (userId: string): Promise<number> => {
  const q = query(collection(db, "orders"), where("userId", "==", userId));
  const snapshot = await getCountFromServer(q);
  return snapshot.data().count;
};

// Get User Profile Data (for loyalty points, etc.)
export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  const docRef = doc(db, "users", userId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as UserProfile;
  }
  return null;
};

// Update User Profile Data
export const updateUserProfile = async (userId: string, data: Partial<UserProfile>): Promise<void> => {
  await setDoc(doc(db, "users", userId), data, { merge: true });
};

// Create Booking
export const createBooking = async (booking: Booking): Promise<void> => {
  await addDoc(collection(db, "bookings"), {
    ...booking,
    createdAt: serverTimestamp(),
  });
};

// Get User Bookings
export const getUserBookings = async (userId: string): Promise<Booking[]> => {
  const q = query(
    collection(db, "bookings"),
    where("userId", "==", userId),
    orderBy("dateTime", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Booking[];
};

// Cancel Booking
export const cancelBooking = async (bookingId: string): Promise<void> => {
  const docRef = doc(db, "bookings", bookingId);
  await setDoc(docRef, { status: "cancelled" }, { merge: true });
};

// Get Shop Dynamic Configuration
export const getShopConfig = async (): Promise<ShopConfig | null> => {
  try {
    const docRef = doc(db, "settings", "shop_config");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as ShopConfig;
    }
  } catch (error) {
    console.error("Error fetching shop config from Firestore:", error);
  }
  return null;
};

export { db };
