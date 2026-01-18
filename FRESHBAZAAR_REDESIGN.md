# 🛒 FreshBazaar - Complete Redesign Documentation

## Table of Contents
1. [System Architecture](#system-architecture)
2. [Database Schema Redesign](#database-schema-redesign)
3. [Wireframes & Screen Flows](#wireframes--screen-flows)
4. [Component Structure](#component-structure)
5. [Feature Mapping](#feature-mapping)
6. [UI/UX Design Guidelines](#uiux-design-guidelines)
7. [API Structure](#api-structure)
8. [Migration Plan](#migration-plan)

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT LAYER (React Native)              │
├─────────────────────────────────────────────────────────────┤
│  • Home (Browse Products)                                   │
│  • Product Detail                                           │
│  • Cart & Checkout                                          │
│  • Orders & Tracking                                        │
│  • Profile & Settings                                       │
│  • Vendor Dashboard (Web)                                    │
│  • Admin Panel (Web)                                        │
└─────────────────────────────────────────────────────────────┘
                            ↕ tRPC
┌─────────────────────────────────────────────────────────────┐
│                    API LAYER (Express + tRPC)              │
├─────────────────────────────────────────────────────────────┤
│  • Product Router (Catalog, Search, Filters)                │
│  • Cart Router (Add, Update, Remove)                         │
│  • Order Router (Create, Track, History)                    │
│  • Payment Router (UPI, Cards, COD)                         │
│  • Vendor Router (Inventory, Orders, Analytics)             │
│  • Admin Router (Users, Vendors, Moderation)                │
│  • Auth Router (JWT, Refresh Tokens)                        │
│  • Notification Router (Push, Email, SMS)                   │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                  SERVICE LAYER                              │
├─────────────────────────────────────────────────────────────┤
│  • Elasticsearch Service (Product Search)                  │
│  • Payment Gateway Service (Razorpay, Paytm, UPI)           │
│  • Maps Service (Google Maps API)                           │
│  • Notification Service (Push, Email, SMS)                   │
│  • Image Storage Service (CDN)                              │
│  • Translation Service (Multi-language)                     │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                  DATA LAYER (MySQL + Redis)                │
├─────────────────────────────────────────────────────────────┤
│  • Products, Categories, Brands                             │
│  • Users, Vendors, Admins                                   │
│  • Orders, Order Items, Payments                            │
│  • Carts, Wishlists                                         │
│  • Reviews, Ratings                                         │
│  • Redis Cache (Hot Products, Sessions)                     │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Frontend:**
- React Native (Expo) - Mobile App
- React 18 + TypeScript
- Tailwind CSS (NativeWind)
- Redux Toolkit (State Management)
- React Query (Server State)
- React Navigation (Routing)
- Socket.io Client (Real-time Updates)

**Backend:**
- Node.js + Express
- tRPC (Type-safe APIs)
- TypeScript
- MySQL (Drizzle ORM)
- Redis (Caching)
- Socket.io (Real-time)

**Services:**
- Elasticsearch (Search)
- Razorpay/Paytm (Payments)
- Google Maps API (Delivery Tracking)
- AWS S3/CloudFront (Image Storage)
- SendGrid (Email)
- Twilio (SMS)

---

## Database Schema Redesign

### Core Tables

#### 1. Users Table (Extended)
```sql
users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  openId VARCHAR(64) UNIQUE NOT NULL,
  name TEXT,
  email VARCHAR(320) UNIQUE,
  phone VARCHAR(20),
  loginMethod VARCHAR(64),
  role ENUM('user', 'vendor', 'admin') DEFAULT 'user',
  isPremium BOOLEAN DEFAULT FALSE,
  premiumExpiresAt TIMESTAMP NULL,
  languagePreference ENUM('en', 'hi', 'te') DEFAULT 'en',
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW() ON UPDATE NOW(),
  lastSignedIn TIMESTAMP DEFAULT NOW()
)
```

#### 2. Vendors Table
```sql
vendors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  storeName VARCHAR(255) NOT NULL,
  description TEXT,
  address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pincode VARCHAR(10) NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(320),
  gstNumber VARCHAR(15),
  licenseNumber VARCHAR(50),
  isVerified BOOLEAN DEFAULT FALSE,
  isActive BOOLEAN DEFAULT TRUE,
  rating DECIMAL(3, 2) DEFAULT 0.00,
  totalOrders INT DEFAULT 0,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW() ON UPDATE NOW(),
  FOREIGN KEY (userId) REFERENCES users(id)
)
```

#### 3. Products Table
```sql
products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  vendorId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  categoryId INT NOT NULL,
  brandId INT,
  sku VARCHAR(100) UNIQUE,
  price DECIMAL(10, 2) NOT NULL,
  discountPrice DECIMAL(10, 2),
  stockQuantity INT DEFAULT 0,
  minOrderQuantity INT DEFAULT 1,
  maxOrderQuantity INT DEFAULT 100,
  unit VARCHAR(50) DEFAULT 'pcs',
  weight DECIMAL(8, 2),
  images JSON, -- Array of image URLs
  isActive BOOLEAN DEFAULT TRUE,
  isFeatured BOOLEAN DEFAULT FALSE,
  regionalTags JSON, -- ['maharashtra', 'gujarat', etc.]
  dietaryTags JSON, -- ['vegan', 'gluten-free', etc.]
  festivalTags JSON, -- ['diwali', 'holi', etc.]
  rating DECIMAL(3, 2) DEFAULT 0.00,
  reviewCount INT DEFAULT 0,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW() ON UPDATE NOW(),
  FOREIGN KEY (vendorId) REFERENCES vendors(id),
  FOREIGN KEY (categoryId) REFERENCES categories(id),
  FOREIGN KEY (brandId) REFERENCES brands(id),
  INDEX idx_category (categoryId),
  INDEX idx_vendor (vendorId),
  FULLTEXT INDEX idx_search (name, description)
)
```

#### 4. Categories Table
```sql
categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  parentId INT NULL,
  icon VARCHAR(50),
  imageUrl VARCHAR(255),
  displayOrder INT DEFAULT 0,
  isActive BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (parentId) REFERENCES categories(id)
)
```

#### 5. Brands Table
```sql
brands (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL UNIQUE,
  logoUrl VARCHAR(255),
  description TEXT,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt TIMESTAMP DEFAULT NOW()
)
```

#### 6. Cart Table
```sql
cart_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  productId INT NOT NULL,
  vendorId INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW() ON UPDATE NOW(),
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (productId) REFERENCES products(id),
  FOREIGN KEY (vendorId) REFERENCES vendors(id),
  UNIQUE KEY unique_user_product (userId, productId)
)
```

#### 7. Orders Table
```sql
orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  orderNumber VARCHAR(20) UNIQUE NOT NULL,
  userId INT NOT NULL,
  vendorId INT NOT NULL,
  status ENUM('pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled') DEFAULT 'pending',
  subtotal DECIMAL(10, 2) NOT NULL,
  deliveryFee DECIMAL(10, 2) DEFAULT 0.00,
  discount DECIMAL(10, 2) DEFAULT 0.00,
  tax DECIMAL(10, 2) DEFAULT 0.00,
  total DECIMAL(10, 2) NOT NULL,
  paymentMethod ENUM('upi', 'card', 'netbanking', 'cod', 'wallet') NOT NULL,
  paymentStatus ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
  paymentId VARCHAR(255),
  deliveryAddress JSON NOT NULL,
  deliveryInstructions TEXT,
  estimatedDeliveryTime TIMESTAMP,
  actualDeliveryTime TIMESTAMP NULL,
  trackingNumber VARCHAR(50),
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW() ON UPDATE NOW(),
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (vendorId) REFERENCES vendors(id),
  INDEX idx_user (userId),
  INDEX idx_vendor (vendorId),
  INDEX idx_status (status)
)
```

#### 8. Order Items Table
```sql
order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  orderId INT NOT NULL,
  productId INT NOT NULL,
  productName VARCHAR(255) NOT NULL, -- Snapshot
  productPrice DECIMAL(10, 2) NOT NULL, -- Snapshot
  quantity INT NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (productId) REFERENCES products(id)
)
```

#### 9. Addresses Table
```sql
addresses (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  type ENUM('home', 'work', 'other') DEFAULT 'home',
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  addressLine1 TEXT NOT NULL,
  addressLine2 TEXT,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pincode VARCHAR(10) NOT NULL,
  landmark TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  isDefault BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW() ON UPDATE NOW(),
  FOREIGN KEY (userId) REFERENCES users(id)
)
```

#### 10. Reviews Table
```sql
reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  orderId INT NOT NULL,
  userId INT NOT NULL,
  productId INT NOT NULL,
  vendorId INT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title VARCHAR(255),
  comment TEXT,
  images JSON,
  isVerifiedPurchase BOOLEAN DEFAULT TRUE,
  isModerated BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW() ON UPDATE NOW(),
  FOREIGN KEY (orderId) REFERENCES orders(id),
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (productId) REFERENCES products(id),
  FOREIGN KEY (vendorId) REFERENCES vendors(id),
  UNIQUE KEY unique_order_product (orderId, productId)
)
```

#### 11. Wishlist Table
```sql
wishlist (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  productId INT NOT NULL,
  createdAt TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (productId) REFERENCES products(id),
  UNIQUE KEY unique_user_product (userId, productId)
)
```

#### 12. Notifications Table
```sql
notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  data JSON,
  isRead BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (userId) REFERENCES users(id),
  INDEX idx_user_unread (userId, isRead)
)
```

---

## Wireframes & Screen Flows

### Mobile App Screens

#### 1. Home Screen (Browse Products)
```
┌─────────────────────────────────────┐
│ [≡] FreshBazaar    [🔔] [👤]       │
├─────────────────────────────────────┤
│ [Search Indian groceries...]  [🔍]  │
├─────────────────────────────────────┤
│ [📍] Deliver to: Home ▼            │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ 🎉 Festival Sale - Up to 50% OFF│ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ Categories:                         │
│ [🥬] [🥛] [🌶️] [🍪] [🥤] [🍚]    │
│ Staples Dairy Spices Snacks Beverages│
├─────────────────────────────────────┤
│ Featured Products:                 │
│ ┌─────┐ ┌─────┐ ┌─────┐            │
│ │[img]│ │[img]│ │[img]│            │
│ │₹199 │ │₹299 │ │₹149 │            │
│ │Basmati│ │Ghee │ │Masala│          │
│ └─────┘ └─────┘ └─────┘            │
├─────────────────────────────────────┤
│ Popular Brands:                     │
│ [Tata] [Amul] [MDH] [Haldiram]     │
└─────────────────────────────────────┘
```

#### 2. Product Detail Screen
```
┌─────────────────────────────────────┐
│ [←]                    [❤️] [🛒]    │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │         [Product Image]         │ │
│ │         Swipe for more          │ │
│ └─────────────────────────────────┘ │
│ ⭐ 4.5 (234 reviews)                 │
│ ₹299  ₹399  Save ₹100 (25% OFF)     │
│ Tata Basmati Rice 1kg                │
│ Sold by: FreshMart Store            │
│ ───────────────────────────────────  │
│ 📦 In Stock (50+ available)         │
│ 🚚 Free delivery on orders ₹500+    │
│ ───────────────────────────────────  │
│ Quantity: [−] 1 [+]                  │
│ ───────────────────────────────────  │
│ Product Details                      │
│ • Premium Basmati Rice               │
│ • Long grain, aromatic               │
│ • Best before: 12 months             │
│ ───────────────────────────────────  │
│ Reviews (234)                         │
│ ⭐⭐⭐⭐⭐ Great quality!            │
│ ───────────────────────────────────  │
│ [Add to Cart] [Buy Now]              │
└─────────────────────────────────────┘
```

#### 3. Cart Screen
```
┌─────────────────────────────────────┐
│ [←] Shopping Cart                    │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ FreshMart Store                 │ │
│ │ ┌─────────────────────────────┐ │ │
│ │ │ [img] Basmati Rice          │ │ │
│ │ │ ₹299 × 2 = ₹598            │ │ │
│ │ │ [−] 2 [+] [🗑️]             │ │ │
│ │ └─────────────────────────────┘ │ │
│ │ ┌─────────────────────────────┐ │ │
│ │ │ [img] Ghee                  │ │ │
│ │ │ ₹299 × 1 = ₹299            │ │ │
│ │ │ [−] 1 [+] [🗑️]             │ │ │
│ │ └─────────────────────────────┘ │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ SpiceLand Store                 │ │
│ │ ┌─────────────────────────────┐ │ │
│ │ │ [img] MDH Garam Masala       │ │ │
│ │ │ ₹149 × 1 = ₹149            │ │ │
│ │ └─────────────────────────────┘ │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ Price Details:                       │
│ Subtotal: ₹1,046                     │
│ Delivery: ₹50                        │
│ Discount: -₹100                      │
│ ───────────────────────────────────  │
│ Total: ₹996                          │
│ ───────────────────────────────────  │
│ [Proceed to Checkout]                │
└─────────────────────────────────────┘
```

#### 4. Checkout Screen
```
┌─────────────────────────────────────┐
│ [←] Checkout                         │
├─────────────────────────────────────┤
│ Delivery Address                     │
│ ┌─────────────────────────────────┐ │
│ │ 🏠 Home                         │ │
│ │ John Doe                        │ │
│ │ 123 Main St, Mumbai 400001      │ │
│ │ +91 98765 43210                 │ │
│ │ [Change]                        │ │
│ └─────────────────────────────────┘ │
│ [+ Add New Address]                 │
├─────────────────────────────────────┤
│ Delivery Instructions                │
│ [Leave at door] [Call before]       │
├─────────────────────────────────────┤
│ Payment Method                       │
│ ┌─────────────────────────────────┐ │
│ │ ( ) UPI                         │ │
│ │ ( ) Credit/Debit Card           │ │
│ │ ( ) Net Banking                 │ │
│ │ (•) Cash on Delivery            │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ Order Summary                        │
│ Items: ₹1,046                        │
│ Delivery: ₹50                        │
│ Total: ₹1,096                        │
│ ───────────────────────────────────  │
│ [Place Order]                        │
└─────────────────────────────────────┘
```

#### 5. Order Tracking Screen
```
┌─────────────────────────────────────┐
│ [←] Order #FRB123456                 │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ Order Confirmed ✓               │ │
│ │ Preparing your order...          │ │
│ │ Out for delivery                │ │
│ │ Delivered                        │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ Estimated Delivery                   │
│ 🕐 Today, 6:00 PM - 7:00 PM         │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ [📍] Live Tracking              │ │
│ │ Driver: Rajesh                  │ │
│ │ [View on Map]                   │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ Order Details                        │
│ Basmati Rice × 2                    │
│ Ghee × 1                            │
│ ───────────────────────────────────  │
│ Total: ₹1,096                        │
│ Payment: Cash on Delivery            │
│ ───────────────────────────────────  │
│ [Contact Driver] [Support]           │
└─────────────────────────────────────┘
```

#### 6. Profile Screen
```
┌─────────────────────────────────────┐
│ [←] Profile                           │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │        [Profile Photo]          │ │
│ │        John Doe                 │ │
│ │        john@example.com         │ │
│ │        [Edit Profile]           │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ 🛒 My Orders                         │
│ ❤️ Wishlist                          │
│ 📍 Saved Addresses                   │
│ 💳 Payment Methods                   │
│ ⭐ My Reviews                        │
│ 🎁 FreshBazaar Premium              │
│ ⚙️ Settings                          │
│ 🌐 Language: English ▼              │
│ 📞 Support                           │
│ 🚪 Logout                            │
└─────────────────────────────────────┘
```

---

## Component Structure

### Component Hierarchy

```
app/
├── (tabs)/
│   ├── index.tsx (Home - Browse Products)
│   ├── cart.tsx (Shopping Cart)
│   ├── orders.tsx (Order History & Tracking)
│   └── profile.tsx (User Profile)
├── product/
│   └── [id].tsx (Product Detail)
├── checkout/
│   └── index.tsx (Checkout Flow)
├── order/
│   └── [id].tsx (Order Tracking)
└── vendor/
    └── dashboard.tsx (Vendor Dashboard - Web)

components/
├── product/
│   ├── product-card.tsx
│   ├── product-detail.tsx
│   ├── product-image-gallery.tsx
│   ├── product-reviews.tsx
│   └── product-specifications.tsx
├── cart/
│   ├── cart-item.tsx
│   ├── cart-summary.tsx
│   └── cart-store-group.tsx
├── checkout/
│   ├── address-selector.tsx
│   ├── payment-method-selector.tsx
│   └── order-summary.tsx
├── order/
│   ├── order-card.tsx
│   ├── order-tracking-timeline.tsx
│   ├── order-map-view.tsx
│   └── order-items-list.tsx
├── search/
│   ├── search-bar.tsx
│   ├── filter-sheet.tsx
│   └── search-results.tsx
├── category/
│   ├── category-grid.tsx
│   └── category-card.tsx
├── vendor/
│   ├── vendor-card.tsx
│   └── vendor-info.tsx
└── ui/
    ├── button.tsx
    ├── input.tsx
    ├── badge.tsx
    ├── rating.tsx
    └── loading.tsx
```

---

## Feature Mapping

### Current App → FreshBazaar Mapping

| Current Feature | FreshBazaar Equivalent | Status |
|----------------|------------------------|--------|
| Shopping Lists | **Cart** (Multi-vendor cart) | Redesign |
| Shopping Items | **Products** (Full catalog) | New |
| Categories | **Categories** (Indian grocery categories) | Extend |
| Collaborative Lists | **Shared Carts** (Family shopping) | Extend |
| Local Storage | **Cart Persistence** + **Wishlist** | Extend |
| Basic Auth | **Full Auth System** (JWT, Refresh) | Extend |
| Simple UI | **E-commerce UI** (Product cards, filters) | Redesign |

### New Features to Add

1. **Product Catalog**
   - Product browsing with images
   - Category navigation
   - Brand filtering
   - Search with Elasticsearch
   - Filters (price, dietary, regional)

2. **Multi-Vendor Cart**
   - Add products from different stores
   - Store grouping in cart
   - Split cart by vendor

3. **Checkout & Payment**
   - Address management
   - Multiple payment methods (UPI, Cards, COD)
   - Order confirmation

4. **Order Management**
   - Order history
   - Real-time tracking
   - Delivery status updates
   - Reorder functionality

5. **Reviews & Ratings**
   - Product reviews
   - Store ratings
   - Verified purchase badges

6. **Wishlist**
   - Save products for later
   - Price drop alerts

7. **Premium Features**
   - Faster delivery
   - Exclusive discounts
   - Priority support

8. **Multi-language**
   - English, Hindi, Telugu
   - Language switcher

9. **Vendor Dashboard** (Web)
   - Inventory management
   - Order processing
   - Analytics

10. **Admin Panel** (Web)
    - User management
    - Vendor moderation
    - Platform analytics

---

## UI/UX Design Guidelines

### Design System

#### Colors
```typescript
// Primary Brand Colors
primary: {
  50: '#F0FDF4',   // Light green
  100: '#DCFCE7',
  500: '#10B981',  // Main green (FreshBazaar)
  600: '#059669',
  700: '#047857',
}

// Accent Colors
accent: {
  orange: '#F59E0B',  // Festival/Deals
  red: '#EF4444',     // Error/Meat category
  blue: '#3B82F6',    // Dairy category
  purple: '#8B5CF6',  // Pantry category
}

// Semantic Colors
success: '#22C55E',
error: '#EF4444',
warning: '#F59E0B',
info: '#3B82F6',
```

#### Typography
```typescript
// Font Families
fontFamily: {
  sans: ['Inter', 'system-ui'],
  hindi: ['Noto Sans Devanagari'],
  telugu: ['Noto Sans Telugu'],
}

// Font Sizes
fontSize: {
  xs: '12px',    // Badges, labels
  sm: '14px',    // Body text
  base: '16px',  // Default
  lg: '18px',    // Headings
  xl: '20px',
  '2xl': '24px', // Page titles
  '3xl': '30px',
}
```

#### Spacing
```typescript
spacing: {
  2: '8px',   // Tight spacing
  4: '16px',  // Default spacing
  6: '24px',  // Section spacing
  8: '32px',  // Large spacing
}
```

#### Components

**Product Card:**
- Image: 16:9 aspect ratio
- Price: Bold, prominent
- Discount badge: Orange, top-right
- Rating: Star icons + count
- Add to cart: Floating button

**Button Styles:**
- Primary: Green background, white text
- Secondary: White background, green border
- Ghost: Transparent, green text
- Destructive: Red background

**Input Fields:**
- Rounded corners (8px)
- Border: 1px solid gray-300
- Focus: Green border
- Error: Red border + message

---

## API Structure

### tRPC Router Structure

```typescript
appRouter = {
  // Product Catalog
  products: {
    list: (filters) => Product[],
    get: (id) => Product,
    search: (query) => Product[],
    byCategory: (categoryId) => Product[],
    byBrand: (brandId) => Product[],
    featured: () => Product[],
  },

  // Cart
  cart: {
    get: () => Cart,
    add: (productId, quantity) => void,
    update: (itemId, quantity) => void,
    remove: (itemId) => void,
    clear: () => void,
  },

  // Orders
  orders: {
    list: () => Order[],
    get: (id) => Order,
    create: (orderData) => Order,
    track: (orderId) => TrackingInfo,
    cancel: (orderId) => void,
    reorder: (orderId) => Order,
  },

  // Addresses
  addresses: {
    list: () => Address[],
    create: (address) => Address,
    update: (id, address) => Address,
    delete: (id) => void,
    setDefault: (id) => void,
  },

  // Payments
  payments: {
    createIntent: (orderId, method) => PaymentIntent,
    verify: (paymentId, signature) => PaymentResult,
  },

  // Reviews
  reviews: {
    list: (productId) => Review[],
    create: (review) => Review,
    update: (id, review) => Review,
  },

  // Wishlist
  wishlist: {
    list: () => Product[],
    add: (productId) => void,
    remove: (productId) => void,
  },

  // Vendors
  vendors: {
    list: () => Vendor[],
    get: (id) => Vendor,
    products: (vendorId) => Product[],
  },
}
```

---

## Migration Plan

### Phase 1: Foundation (Weeks 1-2)
1. ✅ Database schema migration
2. ✅ Update Drizzle schema files
3. ✅ Create migration scripts
4. ✅ Set up Elasticsearch
5. ✅ Configure payment gateways

### Phase 2: Core Features (Weeks 3-5)
1. Product catalog API
2. Search & filters
3. Cart functionality
4. Basic checkout flow
5. Order creation

### Phase 3: Enhanced Features (Weeks 6-8)
1. Payment integration
2. Order tracking
3. Reviews & ratings
4. Wishlist
5. Multi-language support

### Phase 4: Vendor & Admin (Weeks 9-10)
1. Vendor dashboard
2. Admin panel
3. Analytics
4. Moderation tools

### Phase 5: Polish & Launch (Weeks 11-12)
1. UI/UX refinement
2. Performance optimization
3. Testing
4. Beta launch

---

## Next Steps

1. **Review this document** with stakeholders
2. **Approve database schema** changes
3. **Create detailed wireframes** (Figma/Sketch)
4. **Set up development environment** (Elasticsearch, payment sandboxes)
5. **Begin Phase 1 implementation**

---

**Document Version:** 1.0  
**Last Updated:** January 2026  
**Status:** Ready for Review

