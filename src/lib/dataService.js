import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJSON(filename) {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const data = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(data);
}

function writeJSON(filename, data) {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// Products
export function getProducts() {
  return readJSON('products.json');
}

export function getProductById(id) {
  const products = getProducts();
  return products.find((p) => p.id === id) || null;
}

export function getProductsBySeller(sellerId) {
  const products = getProducts();
  return products.filter((p) => p.sellerId === sellerId);
}

export function getFeaturedProducts() {
  const products = getProducts();
  return products.filter((p) => p.featured);
}

export function getProductsByCategory(category) {
  const products = getProducts();
  return products.filter((p) => p.category === category);
}

export function searchProducts(query) {
  const products = getProducts();
  const q = query.toLowerCase();
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.subcategory.toLowerCase().includes(q)
  );
}

export function addProduct(product) {
  const products = getProducts();
  const newProduct = {
    id: 'p' + Date.now(),
    ...product,
    createdAt: new Date().toISOString(),
    featured: false,
  };
  products.push(newProduct);
  writeJSON('products.json', products);
  return newProduct;
}

export function updateProduct(id, updates) {
  const products = getProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;
  products[index] = { ...products[index], ...updates };
  writeJSON('products.json', products);
  return products[index];
}

export function deleteProduct(id) {
  const products = getProducts();
  const filtered = products.filter((p) => p.id !== id);
  if (filtered.length === products.length) return false;
  writeJSON('products.json', filtered);
  return true;
}

// Users
export function getUsers() {
  return readJSON('users.json');
}

export function getUserById(id) {
  const users = getUsers();
  return users.find((u) => u.id === id) || null;
}

export function getUserByEmail(email) {
  const users = getUsers();
  return users.find((u) => u.email === email) || null;
}

export function addUser(user) {
  const users = getUsers();
  const newUser = {
    id: 'u' + Date.now(),
    ...user,
    role: 'user',
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  writeJSON('users.json', users);
  return newUser;
}

export function updateUser(id, updates) {
  const users = getUsers();
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return null;
  users[index] = { ...users[index], ...updates };
  writeJSON('users.json', users);
  return users[index];
}

export function deleteUser(id) {
  const users = getUsers();
  const filtered = users.filter((u) => u.id !== id);
  if (filtered.length === users.length) return false;
  writeJSON('users.json', filtered);
  return true;
}

// Orders
export function getOrders() {
  return readJSON('orders.json');
}

export function getOrderById(id) {
  const orders = getOrders();
  return orders.find((o) => o.id === id) || null;
}

export function getOrdersByUser(userId) {
  const orders = getOrders();
  return orders.filter((o) => o.userId === userId);
}

export function addOrder(order) {
  const orders = getOrders();
  const newOrder = {
    id: 'o' + Date.now(),
    ...order,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  orders.push(newOrder);
  writeJSON('orders.json', orders);
  return newOrder;
}

export function updateOrder(id, updates) {
  const orders = getOrders();
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return null;
  orders[index] = { ...orders[index], ...updates };
  writeJSON('orders.json', orders);
  return orders[index];
}