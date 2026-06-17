import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';

const ADMIN_EMAIL = 'allisonmasih687@gmail.com';

// ========== USERS ==========

export async function createOrUpdateUser(user) {
  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    // User exists — update last login
    await updateDoc(userRef, { lastLogin: serverTimestamp() });
    return { id: user.uid, ...userSnap.data() };
  } else {
    // New user — create document
    const role = user.email === ADMIN_EMAIL ? 'admin' : 'user';
    const userData = {
      uid: user.uid,
      name: user.displayName || '',
      email: user.email || '',
      avatar: user.photoURL || '',
      phone: '',
      location: '',
      role: role,
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp(),
    };
    await setDoc(userRef, userData);
    return userData;
  }
}

export function subscribeToUsers(callback) {
  const usersCollection = collection(db, 'users');
  const q = query(usersCollection, orderBy('createdAt', 'desc'));
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const users = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(users);
  });
  return unsubscribe;
}

export async function getUserById(uid) {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  if (!userSnap.exists()) return null;
  return { id: userSnap.id, ...userSnap.data() };
}

export async function getAllUsers() {
  const usersCollection = collection(db, 'users');
  const snapshot = await getDocs(usersCollection);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateUserRole(uid, role) {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, { role });
}

export async function updateUserProfile(uid, data) {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, data);
}

// ========== PRODUCTS ==========

export async function getProducts(category = null, searchQuery = null) {
  let productsQuery;
  const productsCollection = collection(db, 'products');

  if (category) {
    productsQuery = query(productsCollection, where('category', '==', category));
  } else {
    productsQuery = productsCollection;
  }

  const snapshot = await getDocs(productsQuery);
  let products = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

  // Client-side search filter
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
    );
  }

  return products;
}

export async function getFeaturedProducts() {
  const productsCollection = collection(db, 'products');
  const q = query(productsCollection, where('featured', '==', true));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getProductById(id) {
  const productRef = doc(db, 'products', id);
  const productSnap = await getDoc(productRef);
  if (!productSnap.exists()) return null;
  return { id: productSnap.id, ...productSnap.data() };
}

export async function getProductsBySeller(sellerId) {
  const productsCollection = collection(db, 'products');
  const q = query(productsCollection, where('sellerId', '==', sellerId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addProduct(product) {
  const productsCollection = collection(db, 'products');
  const docRef = await addDoc(productsCollection, {
    ...product,
    featured: false,
    createdAt: serverTimestamp(),
  });
  return { id: docRef.id, ...product };
}

export async function updateProduct(id, updates) {
  const productRef = doc(db, 'products', id);
  await updateDoc(productRef, updates);
  return { id, ...updates };
}

export async function deleteProduct(id) {
  const productRef = doc(db, 'products', id);
  await deleteDoc(productRef);
}

// ========== ORDERS ==========

export async function getOrders(userId = null) {
  const ordersCollection = collection(db, 'orders');

  let ordersQuery;
  if (userId) {
    ordersQuery = query(ordersCollection, where('userId', '==', userId));
  } else {
    ordersQuery = ordersCollection;
  }

  const snapshot = await getDocs(ordersQuery);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getOrderById(id) {
  const orderRef = doc(db, 'orders', id);
  const orderSnap = await getDoc(orderRef);
  if (!orderSnap.exists()) return null;
  return { id: orderSnap.id, ...orderSnap.data() };
}

export async function addOrder(order) {
  const ordersCollection = collection(db, 'orders');
  const docRef = await addDoc(ordersCollection, {
    ...order,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
  return { id: docRef.id, ...order, status: 'pending' };
}

export async function updateOrderStatus(id, status) {
  const orderRef = doc(db, 'orders', id);
  await updateDoc(orderRef, { status });
  return { id, status };
}