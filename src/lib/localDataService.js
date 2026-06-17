/**
 * Client-side data service using localStorage.
 * Replaces firestoreService.js for local storage.
 * Firebase Auth is still used for authentication (sign-in/sign-out).
 */

const ADMIN_EMAIL = 'allisonmasih687@gmail.com';

const STORAGE_KEYS = {
  users: 'petvet_users_local',
  products: 'petvet_products_local',
  orders: 'petvet_orders_local',
};

// ========== INITIAL SEED DATA ==========

const SEED_PRODUCTS = [
  {
    id: 'p1',
    name: 'Golden Retriever Puppy',
    category: 'pets',
    subcategory: 'dogs',
    price: 25000,
    description: 'Adorable Golden Retriever puppy, 3 months old, vaccinated, very friendly and playful. Perfect for families.',
    image: 'https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=500',
    sellerId: 'u1',
    sellerName: 'PetShop Delhi',
    condition: 'new',
    location: 'New Delhi',
    createdAt: '2025-01-15T10:30:00Z',
    featured: true,
    stock: 2,
  },
  {
    id: 'p2',
    name: 'Persian Cat',
    category: 'pets',
    subcategory: 'cats',
    price: 18000,
    description: 'Beautiful Persian cat, 6 months old, well-trained, litter trained, very calm and affectionate.',
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500',
    sellerId: 'u2',
    sellerName: 'Kitty Corner',
    condition: 'new',
    location: 'Mumbai',
    createdAt: '2025-01-18T14:20:00Z',
    featured: true,
    stock: 3,
  },
  {
    id: 'p3',
    name: 'Premium Dog Food (5kg)',
    category: 'accessories',
    subcategory: 'food',
    price: 2500,
    description: 'High-quality premium dog food. Suitable for all breeds. Rich in protein and vitamins.',
    image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=500',
    sellerId: 'u1',
    sellerName: 'PetShop Delhi',
    condition: 'new',
    location: 'New Delhi',
    createdAt: '2025-01-20T09:15:00Z',
    featured: true,
    stock: 15,
  },
  {
    id: 'p4',
    name: 'Luxury Pet Bed',
    category: 'accessories',
    subcategory: 'beds',
    price: 3500,
    description: 'Comfortable and cozy pet bed for dogs and cats. Soft cushion, washable cover. Size: Large.',
    image: 'https://images.unsplash.com/photo-1615497001839-b0a0eac3274c?w=500',
    sellerId: 'u3',
    sellerName: 'Pet Comfort',
    condition: 'new',
    location: 'Bangalore',
    createdAt: '2025-01-22T11:45:00Z',
    featured: false,
    stock: 8,
  },
  {
    id: 'p5',
    name: 'German Shepherd Puppy',
    category: 'pets',
    subcategory: 'dogs',
    price: 30000,
    description: 'Pure breed German Shepherd puppy, 2 months old, first vaccination done. Guard dog training potential.',
    image: 'https://images.unsplash.com/photo-1589941013453-ec89c35b7e0a?w=500',
    sellerId: 'u2',
    sellerName: 'Kitty Corner',
    condition: 'new',
    location: 'Pune',
    createdAt: '2025-01-25T16:00:00Z',
    featured: true,
    stock: 1,
  },
  {
    id: 'p6',
    name: 'Cat Scratching Post',
    category: 'accessories',
    subcategory: 'toys',
    price: 1200,
    description: 'Durable cat scratching post with hanging toy. Protects your furniture. Height: 80cm.',
    image: 'https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=500',
    sellerId: 'u3',
    sellerName: 'Pet Comfort',
    condition: 'new',
    location: 'Chennai',
    createdAt: '2025-02-01T08:30:00Z',
    featured: false,
    stock: 20,
  },
  {
    id: 'p7',
    name: 'Labrador Puppy',
    category: 'pets',
    subcategory: 'dogs',
    price: 22000,
    description: 'Friendly Labrador Retriever puppy, 4 months old. Fully vaccinated. Great with kids.',
    image: 'https://images.unsplash.com/photo-1591946614720-90a587da4a36?w=500',
    sellerId: 'u1',
    sellerName: 'PetShop Delhi',
    condition: 'new',
    location: 'Delhi',
    createdAt: '2025-02-05T13:20:00Z',
    featured: true,
    stock: 3,
  },
  {
    id: 'p8',
    name: 'Adjustable Pet Collar',
    category: 'accessories',
    subcategory: 'collars',
    price: 450,
    description: 'Adjustable nylon pet collar with bell. Available in multiple colors. Fits neck size 20-35cm.',
    image: 'https://images.unsplash.com/photo-1583337130417-13104dec14c2?w=500',
    sellerId: 'u2',
    sellerName: 'Kitty Corner',
    condition: 'new',
    location: 'Mumbai',
    createdAt: '2025-02-08T10:00:00Z',
    featured: false,
    stock: 50,
  },
  {
    id: 'p9',
    name: 'Ragdoll Kitten',
    category: 'pets',
    subcategory: 'cats',
    price: 35000,
    description: 'Stunning Ragdoll kitten, blue eyes, 4 months old. Gentle temperament. KC registered.',
    image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=500',
    sellerId: 'u3',
    sellerName: 'Pet Comfort',
    condition: 'new',
    location: 'Hyderabad',
    createdAt: '2025-02-10T15:45:00Z',
    featured: true,
    stock: 2,
  },
  {
    id: 'p10',
    name: 'Automatic Pet Feeder',
    category: 'accessories',
    subcategory: 'feeders',
    price: 4500,
    description: 'Smart automatic pet feeder with timer. 5L capacity. Programmable meal times. Works with cats and dogs.',
    image: 'https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=500',
    sellerId: 'u1',
    sellerName: 'PetShop Delhi',
    condition: 'new',
    location: 'Bangalore',
    createdAt: '2025-02-12T09:30:00Z',
    featured: false,
    stock: 10,
  },
];

const SEED_USERS = [
  {
    id: 'u1',
    name: 'PetShop Delhi',
    email: 'admin@petvet.com',
    role: 'admin',
    phone: '9876543210',
    location: 'New Delhi',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
    createdAt: '2025-01-01T00:00:00Z',
  },
  {
    id: 'u2',
    name: 'Kitty Corner',
    email: 'kitty@petvet.com',
    role: 'seller',
    phone: '9876543211',
    location: 'Mumbai',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
    createdAt: '2025-01-05T10:00:00Z',
  },
  {
    id: 'u3',
    name: 'Pet Comfort',
    email: 'comfort@petvet.com',
    role: 'seller',
    phone: '9876543212',
    location: 'Bangalore',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100',
    createdAt: '2025-01-10T14:30:00Z',
  },
  {
    id: 'u4',
    name: 'John Buyer',
    email: 'john@petvet.com',
    role: 'user',
    phone: '9876543213',
    location: 'Chennai',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
    createdAt: '2025-01-12T08:00:00Z',
  },
];

const SEED_ORDERS = [
  {
    id: 'o1',
    userId: 'u4',
    userName: 'John Buyer',
    items: [
      {
        productId: 'p1',
        productName: 'Golden Retriever Puppy',
        price: 25000,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=500',
      },
    ],
    total: 25000,
    shippingAddress: {
      name: 'John Buyer',
      phone: '9876543213',
      address: '123 Main Street, Chennai',
      city: 'Chennai',
      pincode: '600001',
    },
    status: 'delivered',
    paymentMethod: 'cod',
    createdAt: '2025-02-01T10:00:00Z',
  },
  {
    id: 'o2',
    userId: 'u4',
    userName: 'John Buyer',
    items: [
      {
        productId: 'p3',
        productName: 'Premium Dog Food (5kg)',
        price: 2500,
        quantity: 2,
        image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=500',
      },
      {
        productId: 'p8',
        productName: 'Adjustable Pet Collar',
        price: 450,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1583337130417-13104dec14c2?w=500',
      },
    ],
    total: 5450,
    shippingAddress: {
      name: 'John Buyer',
      phone: '9876543213',
      address: '123 Main Street, Chennai',
      city: 'Chennai',
      pincode: '600001',
    },
    status: 'shipped',
    paymentMethod: 'online',
    createdAt: '2025-02-10T14:30:00Z',
  },
];

// ========== HELPERS ==========

function getData(key) {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(key);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function setData(key, data) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
}

function generateId(prefix) {
  return prefix + Date.now() + Math.random().toString(36).substring(2, 8);
}

// ========== INITIALIZATION ==========

export function initializeData() {
  if (typeof window === 'undefined') return;

  // Only seed if no data exists
  if (!localStorage.getItem(STORAGE_KEYS.products)) {
    setData(STORAGE_KEYS.products, SEED_PRODUCTS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.users)) {
    setData(STORAGE_KEYS.users, SEED_USERS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.orders)) {
    setData(STORAGE_KEYS.orders, SEED_ORDERS);
  }
}

// ========== USERS ==========

export async function createOrUpdateUser(user) {
  const users = getData(STORAGE_KEYS.users);
  const existingIndex = users.findIndex((u) => u.id === user.uid || u.email === user.email);

  if (existingIndex >= 0) {
    // Update existing user
    users[existingIndex] = {
      ...users[existingIndex],
      lastLogin: new Date().toISOString(),
      name: user.displayName || users[existingIndex].name,
      avatar: user.photoURL || users[existingIndex].avatar,
    };
    setData(STORAGE_KEYS.users, users);
    return { uid: users[existingIndex].id, ...users[existingIndex] };
  } else {
    // Create new user
    const role = user.email === ADMIN_EMAIL ? 'admin' : 'user';
    const newUser = {
      id: user.uid,
      uid: user.uid,
      name: user.displayName || '',
      email: user.email || '',
      avatar: user.photoURL || '',
      phone: '',
      location: '',
      role: role,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    };
    users.push(newUser);
    setData(STORAGE_KEYS.users, users);
    return { uid: newUser.id, ...newUser };
  }
}

export async function getUserById(uid) {
  const users = getData(STORAGE_KEYS.users);
  const user = users.find((u) => u.id === uid || u.uid === uid);
  return user || null;
}

export async function getAllUsers() {
  return getData(STORAGE_KEYS.users);
}

export async function updateUserRole(uid, role) {
  const users = getData(STORAGE_KEYS.users);
  const index = users.findIndex((u) => u.id === uid || u.uid === uid);
  if (index === -1) return;
  users[index].role = role;
  setData(STORAGE_KEYS.users, users);
}

export async function updateUserProfile(uid, data) {
  const users = getData(STORAGE_KEYS.users);
  const index = users.findIndex((u) => u.id === uid || u.uid === uid);
  if (index === -1) return;
  users[index] = { ...users[index], ...data };
  setData(STORAGE_KEYS.users, users);
}

export function subscribeToUsers(callback) {
  // No real-time updates in localStorage — call once with current data
  const users = getData(STORAGE_KEYS.users);
  callback(users);
  return () => {}; // Return empty unsubscribe function
}

// ========== PRODUCTS ==========

export async function getProducts(category = null, searchQuery = null) {
  let products = getData(STORAGE_KEYS.products);

  if (category) {
    products = products.filter((p) => p.category === category);
  }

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
  const products = getData(STORAGE_KEYS.products);
  return products.filter((p) => p.featured);
}

export async function getProductById(id) {
  const products = getData(STORAGE_KEYS.products);
  return products.find((p) => p.id === id) || null;
}

export async function getProductsBySeller(sellerId) {
  const products = getData(STORAGE_KEYS.products);
  return products.filter((p) => p.sellerId === sellerId);
}

export async function addProduct(product) {
  const products = getData(STORAGE_KEYS.products);
  const newProduct = {
    id: generateId('p'),
    ...product,
    featured: false,
    createdAt: new Date().toISOString(),
  };
  products.push(newProduct);
  setData(STORAGE_KEYS.products, products);
  return newProduct;
}

export async function updateProduct(id, updates) {
  const products = getData(STORAGE_KEYS.products);
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;
  products[index] = { ...products[index], ...updates };
  setData(STORAGE_KEYS.products, products);
  return products[index];
}

export async function deleteProduct(id) {
  const products = getData(STORAGE_KEYS.products);
  const filtered = products.filter((p) => p.id !== id);
  if (filtered.length === products.length) return false;
  setData(STORAGE_KEYS.products, filtered);
  return true;
}

// ========== ORDERS ==========

export async function getOrders(userId = null) {
  const orders = getData(STORAGE_KEYS.orders);
  if (userId) {
    return orders.filter((o) => o.userId === userId);
  }
  return orders;
}

export async function getOrderById(id) {
  const orders = getData(STORAGE_KEYS.orders);
  return orders.find((o) => o.id === id) || null;
}

export async function addOrder(order) {
  const orders = getData(STORAGE_KEYS.orders);
  const newOrder = {
    id: generateId('o'),
    ...order,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  orders.push(newOrder);
  setData(STORAGE_KEYS.orders, orders);
  return newOrder;
}

export async function updateOrderStatus(id, status) {
  const orders = getData(STORAGE_KEYS.orders);
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return null;
  orders[index].status = status;
  setData(STORAGE_KEYS.orders, orders);
  return orders[index];
}