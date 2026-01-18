# 🔌 FreshBazaar - API Specifications & Implementation Guide

## Table of Contents
1. [tRPC Router Structure](#trpc-router-structure)
2. [API Endpoints](#api-endpoints)
3. [Database Migrations](#database-migrations)
4. [Integration Services](#integration-services)
5. [Error Handling](#error-handling)

---

## tRPC Router Structure

### Complete Router Definition

```typescript
// server/routers.ts

export const appRouter = router({
  // System & Auth
  system: systemRouter,
  auth: authRouter,
  
  // Product Catalog
  products: productRouter,
  
  // Cart Management
  cart: cartRouter,
  
  // Orders
  orders: orderRouter,
  
  // Addresses
  addresses: addressRouter,
  
  // Payments
  payments: paymentRouter,
  
  // Reviews
  reviews: reviewRouter,
  
  // Wishlist
  wishlist: wishlistRouter,
  
  // Vendors
  vendors: vendorRouter,
  
  // Search
  search: searchRouter,
  
  // Notifications
  notifications: notificationRouter,
});
```

---

## API Endpoints

### 1. Product Router

```typescript
products: router({
  // List products with filters
  list: protectedProcedure
    .input(z.object({
      categoryId: z.number().optional(),
      brandId: z.number().optional(),
      minPrice: z.number().optional(),
      maxPrice: z.number().optional(),
      inStock: z.boolean().optional(),
      dietary: z.array(z.string()).optional(),
      regional: z.array(z.string()).optional(),
      page: z.number().default(1),
      limit: z.number().default(20),
    }))
    .query(async ({ input }) => {
      return await db.getProducts(input);
    }),

  // Get single product
  get: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const product = await db.getProduct(input.id);
      if (!product) throw new Error('Product not found');
      return product;
    }),

  // Search products
  search: publicProcedure
    .input(z.object({
      query: z.string().min(1),
      filters: z.object({
        categoryId: z.number().optional(),
        brandId: z.number().optional(),
        priceRange: z.tuple([z.number(), z.number()]).optional(),
      }).optional(),
      page: z.number().default(1),
      limit: z.number().default(20),
    }))
    .query(async ({ input }) => {
      // Use Elasticsearch for search
      return await searchService.search(input.query, input.filters, {
        page: input.page,
        limit: input.limit,
      });
    }),

  // Get featured products
  featured: publicProcedure
    .query(async () => {
      return await db.getFeaturedProducts();
    }),

  // Get products by category
  byCategory: publicProcedure
    .input(z.object({
      categoryId: z.number(),
      page: z.number().default(1),
      limit: z.number().default(20),
    }))
    .query(async ({ input }) => {
      return await db.getProductsByCategory(input.categoryId, {
        page: input.page,
        limit: input.limit,
      });
    }),

  // Get products by brand
  byBrand: publicProcedure
    .input(z.object({
      brandId: z.number(),
      page: z.number().default(1),
      limit: z.number().default(20),
    }))
    .query(async ({ input }) => {
      return await db.getProductsByBrand(input.brandId, {
        page: input.page,
        limit: input.limit,
      });
    }),
}),
```

---

### 2. Cart Router

```typescript
cart: router({
  // Get user's cart
  get: protectedProcedure
    .query(async ({ ctx }) => {
      return await db.getCart(ctx.user.id);
    }),

  // Add item to cart
  add: protectedProcedure
    .input(z.object({
      productId: z.number(),
      quantity: z.number().min(1),
    }))
    .mutation(async ({ ctx, input }) => {
      // Check product availability
      const product = await db.getProduct(input.productId);
      if (!product || !product.inStock) {
        throw new Error('Product not available');
      }

      // Check if item already in cart
      const existingItem = await db.getCartItem(
        ctx.user.id,
        input.productId
      );

      if (existingItem) {
        // Update quantity
        return await db.updateCartItem(existingItem.id, {
          quantity: existingItem.quantity + input.quantity,
        });
      } else {
        // Add new item
        return await db.addCartItem({
          userId: ctx.user.id,
          productId: input.productId,
          vendorId: product.vendorId,
          quantity: input.quantity,
        });
      }
    }),

  // Update cart item quantity
  update: protectedProcedure
    .input(z.object({
      itemId: z.number(),
      quantity: z.number().min(1),
    }))
    .mutation(async ({ ctx, input }) => {
      const item = await db.getCartItemById(input.itemId);
      if (!item || item.userId !== ctx.user.id) {
        throw new Error('Cart item not found');
      }

      return await db.updateCartItem(input.itemId, {
        quantity: input.quantity,
      });
    }),

  // Remove item from cart
  remove: protectedProcedure
    .input(z.object({ itemId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const item = await db.getCartItemById(input.itemId);
      if (!item || item.userId !== ctx.user.id) {
        throw new Error('Cart item not found');
      }

      return await db.removeCartItem(input.itemId);
    }),

  // Clear entire cart
  clear: protectedProcedure
    .mutation(async ({ ctx }) => {
      return await db.clearCart(ctx.user.id);
    }),

  // Get cart summary (totals)
  summary: protectedProcedure
    .query(async ({ ctx }) => {
      const cart = await db.getCart(ctx.user.id);
      return calculateCartSummary(cart);
    }),
}),
```

---

### 3. Order Router

```typescript
orders: router({
  // List user's orders
  list: protectedProcedure
    .input(z.object({
      status: z.enum([
        'pending',
        'confirmed',
        'preparing',
        'ready',
        'out_for_delivery',
        'delivered',
        'cancelled',
      ]).optional(),
      page: z.number().default(1),
      limit: z.number().default(20),
    }).optional())
    .query(async ({ ctx, input }) => {
      return await db.getUserOrders(ctx.user.id, input);
    }),

  // Get single order
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const order = await db.getOrder(input.id);
      if (!order || order.userId !== ctx.user.id) {
        throw new Error('Order not found');
      }
      return order;
    }),

  // Create new order
  create: protectedProcedure
    .input(z.object({
      addressId: z.number(),
      paymentMethod: z.enum(['upi', 'card', 'netbanking', 'cod', 'wallet']),
      deliveryInstructions: z.string().optional(),
      items: z.array(z.object({
        productId: z.number(),
        quantity: z.number(),
      })),
    }))
    .mutation(async ({ ctx, input }) => {
      // Validate cart items
      const cart = await db.getCart(ctx.user.id);
      if (cart.items.length === 0) {
        throw new Error('Cart is empty');
      }

      // Get address
      const address = await db.getAddress(input.addressId);
      if (!address || address.userId !== ctx.user.id) {
        throw new Error('Invalid address');
      }

      // Group items by vendor
      const ordersByVendor = groupItemsByVendor(cart.items);

      // Create orders for each vendor
      const orders = await Promise.all(
        ordersByVendor.map(async (vendorGroup) => {
          const orderData = {
            userId: ctx.user.id,
            vendorId: vendorGroup.vendorId,
            addressId: input.addressId,
            paymentMethod: input.paymentMethod,
            deliveryInstructions: input.deliveryInstructions,
            items: vendorGroup.items,
          };

          return await db.createOrder(orderData);
        })
      );

      // Clear cart
      await db.clearCart(ctx.user.id);

      // Process payment if not COD
      if (input.paymentMethod !== 'cod') {
        // Initiate payment
        // This would integrate with payment gateway
      }

      return orders;
    }),

  // Track order
  track: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const order = await db.getOrder(input.id);
      if (!order || order.userId !== ctx.user.id) {
        throw new Error('Order not found');
      }

      return {
        order,
        statusHistory: await db.getOrderStatusHistory(input.id),
        trackingInfo: await trackingService.getTrackingInfo(order.trackingNumber),
      };
    }),

  // Cancel order
  cancel: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const order = await db.getOrder(input.id);
      if (!order || order.userId !== ctx.user.id) {
        throw new Error('Order not found');
      }

      if (!['pending', 'confirmed'].includes(order.status)) {
        throw new Error('Order cannot be cancelled');
      }

      // Process refund if payment was made
      if (order.paymentStatus === 'paid') {
        await paymentService.refund(order.paymentId);
      }

      return await db.updateOrder(input.id, {
        status: 'cancelled',
      });
    }),

  // Reorder
  reorder: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const order = await db.getOrder(input.id);
      if (!order || order.userId !== ctx.user.id) {
        throw new Error('Order not found');
      }

      // Get order items
      const items = await db.getOrderItems(input.id);

      // Add items to cart
      await Promise.all(
        items.map((item) =>
          db.addCartItem({
            userId: ctx.user.id,
            productId: item.productId,
            vendorId: order.vendorId,
            quantity: item.quantity,
          })
        )
      );

      return { success: true };
    }),
}),
```

---

### 4. Address Router

```typescript
addresses: router({
  // List user addresses
  list: protectedProcedure
    .query(async ({ ctx }) => {
      return await db.getUserAddresses(ctx.user.id);
    }),

  // Get single address
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const address = await db.getAddress(input.id);
      if (!address || address.userId !== ctx.user.id) {
        throw new Error('Address not found');
      }
      return address;
    }),

  // Create address
  create: protectedProcedure
    .input(z.object({
      type: z.enum(['home', 'work', 'other']),
      name: z.string().min(1),
      phone: z.string().min(10),
      addressLine1: z.string().min(1),
      addressLine2: z.string().optional(),
      city: z.string().min(1),
      state: z.string().min(1),
      pincode: z.string().min(6),
      landmark: z.string().optional(),
      latitude: z.number().optional(),
      longitude: z.number().optional(),
      isDefault: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      // If setting as default, unset other defaults
      if (input.isDefault) {
        await db.unsetDefaultAddresses(ctx.user.id);
      }

      return await db.createAddress({
        ...input,
        userId: ctx.user.id,
      });
    }),

  // Update address
  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      type: z.enum(['home', 'work', 'other']).optional(),
      name: z.string().optional(),
      phone: z.string().optional(),
      addressLine1: z.string().optional(),
      addressLine2: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      pincode: z.string().optional(),
      landmark: z.string().optional(),
      latitude: z.number().optional(),
      longitude: z.number().optional(),
      isDefault: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const address = await db.getAddress(input.id);
      if (!address || address.userId !== ctx.user.id) {
        throw new Error('Address not found');
      }

      // If setting as default, unset other defaults
      if (input.isDefault) {
        await db.unsetDefaultAddresses(ctx.user.id);
      }

      const { id, ...updateData } = input;
      return await db.updateAddress(id, updateData);
    }),

  // Delete address
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const address = await db.getAddress(input.id);
      if (!address || address.userId !== ctx.user.id) {
        throw new Error('Address not found');
      }

      return await db.deleteAddress(input.id);
    }),

  // Set default address
  setDefault: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const address = await db.getAddress(input.id);
      if (!address || address.userId !== ctx.user.id) {
        throw new Error('Address not found');
      }

      await db.unsetDefaultAddresses(ctx.user.id);
      return await db.updateAddress(input.id, { isDefault: true });
    }),
}),
```

---

### 5. Payment Router

```typescript
payments: router({
  // Create payment intent
  createIntent: protectedProcedure
    .input(z.object({
      orderId: z.number(),
      method: z.enum(['upi', 'card', 'netbanking', 'wallet']),
    }))
    .mutation(async ({ ctx, input }) => {
      const order = await db.getOrder(input.orderId);
      if (!order || order.userId !== ctx.user.id) {
        throw new Error('Order not found');
      }

      // Create payment intent with Razorpay/Paytm
      const paymentIntent = await paymentService.createIntent({
        amount: order.total,
        currency: 'INR',
        method: input.method,
        orderId: order.id,
        userId: ctx.user.id,
      });

      return paymentIntent;
    }),

  // Verify payment
  verify: protectedProcedure
    .input(z.object({
      paymentId: z.string(),
      orderId: z.number(),
      signature: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify payment signature
      const isValid = await paymentService.verifyPayment(
        input.paymentId,
        input.orderId,
        input.signature
      );

      if (!isValid) {
        throw new Error('Payment verification failed');
      }

      // Update order payment status
      await db.updateOrder(input.orderId, {
        paymentStatus: 'paid',
        paymentId: input.paymentId,
      });

      return { success: true };
    }),

  // Get payment methods
  getMethods: protectedProcedure
    .query(async ({ ctx }) => {
      return await paymentService.getAvailableMethods();
    }),
}),
```

---

### 6. Review Router

```typescript
reviews: router({
  // List product reviews
  list: publicProcedure
    .input(z.object({
      productId: z.number(),
      page: z.number().default(1),
      limit: z.number().default(20),
    }))
    .query(async ({ input }) => {
      return await db.getProductReviews(input.productId, {
        page: input.page,
        limit: input.limit,
      });
    }),

  // Create review
  create: protectedProcedure
    .input(z.object({
      orderId: z.number(),
      productId: z.number(),
      rating: z.number().min(1).max(5),
      title: z.string().optional(),
      comment: z.string().optional(),
      images: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify user has ordered this product
      const order = await db.getOrder(input.orderId);
      if (!order || order.userId !== ctx.user.id) {
        throw new Error('Order not found');
      }

      const orderItems = await db.getOrderItems(input.orderId);
      const hasProduct = orderItems.some(
        (item) => item.productId === input.productId
      );

      if (!hasProduct) {
        throw new Error('Product not in order');
      }

      // Check if review already exists
      const existingReview = await db.getReview(
        input.orderId,
        input.productId
      );

      if (existingReview) {
        throw new Error('Review already exists');
      }

      return await db.createReview({
        orderId: input.orderId,
        userId: ctx.user.id,
        productId: input.productId,
        vendorId: order.vendorId,
        rating: input.rating,
        title: input.title,
        comment: input.comment,
        images: input.images,
        isVerifiedPurchase: true,
      });
    }),

  // Update review
  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      rating: z.number().min(1).max(5).optional(),
      title: z.string().optional(),
      comment: z.string().optional(),
      images: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const review = await db.getReviewById(input.id);
      if (!review || review.userId !== ctx.user.id) {
        throw new Error('Review not found');
      }

      const { id, ...updateData } = input;
      return await db.updateReview(id, updateData);
    }),

  // Delete review
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const review = await db.getReviewById(input.id);
      if (!review || review.userId !== ctx.user.id) {
        throw new Error('Review not found');
      }

      return await db.deleteReview(input.id);
    }),
}),
```

---

### 7. Wishlist Router

```typescript
wishlist: router({
  // List wishlist items
  list: protectedProcedure
    .query(async ({ ctx }) => {
      const wishlistItems = await db.getWishlist(ctx.user.id);
      // Fetch full product details
      const products = await Promise.all(
        wishlistItems.map((item) => db.getProduct(item.productId))
      );
      return products.filter(Boolean);
    }),

  // Add to wishlist
  add: protectedProcedure
    .input(z.object({ productId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Check if already in wishlist
      const existing = await db.getWishlistItem(
        ctx.user.id,
        input.productId
      );

      if (existing) {
        throw new Error('Already in wishlist');
      }

      return await db.addWishlistItem({
        userId: ctx.user.id,
        productId: input.productId,
      });
    }),

  // Remove from wishlist
  remove: protectedProcedure
    .input(z.object({ productId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      return await db.removeWishlistItem(ctx.user.id, input.productId);
    }),

  // Check if product is in wishlist
  has: protectedProcedure
    .input(z.object({ productId: z.number() }))
    .query(async ({ ctx, input }) => {
      const item = await db.getWishlistItem(
        ctx.user.id,
        input.productId
      );
      return !!item;
    }),
}),
```

---

## Database Migrations

### Migration Script Structure

```typescript
// drizzle/migrations/0002_freshbazaar_products.sql

-- Create categories table
CREATE TABLE categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  parentId INT NULL,
  icon VARCHAR(50),
  imageUrl VARCHAR(255),
  displayOrder INT DEFAULT 0,
  isActive BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (parentId) REFERENCES categories(id)
);

-- Create brands table
CREATE TABLE brands (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL UNIQUE,
  logoUrl VARCHAR(255),
  description TEXT,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt TIMESTAMP DEFAULT NOW()
);

-- Create vendors table
CREATE TABLE vendors (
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
);

-- Create products table
CREATE TABLE products (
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
  images JSON,
  isActive BOOLEAN DEFAULT TRUE,
  isFeatured BOOLEAN DEFAULT FALSE,
  regionalTags JSON,
  dietaryTags JSON,
  festivalTags JSON,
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
);

-- Create cart_items table
CREATE TABLE cart_items (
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
);

-- Create addresses table
CREATE TABLE addresses (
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
);

-- Create orders table
CREATE TABLE orders (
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
);

-- Create order_items table
CREATE TABLE order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  orderId INT NOT NULL,
  productId INT NOT NULL,
  productName VARCHAR(255) NOT NULL,
  productPrice DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (productId) REFERENCES products(id)
);

-- Create reviews table
CREATE TABLE reviews (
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
);

-- Create wishlist table
CREATE TABLE wishlist (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  productId INT NOT NULL,
  createdAt TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (productId) REFERENCES products(id),
  UNIQUE KEY unique_user_product (userId, productId)
);

-- Create notifications table
CREATE TABLE notifications (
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
);

-- Update users table
ALTER TABLE users
  ADD COLUMN phone VARCHAR(20),
  ADD COLUMN isPremium BOOLEAN DEFAULT FALSE,
  ADD COLUMN premiumExpiresAt TIMESTAMP NULL,
  ADD COLUMN languagePreference ENUM('en', 'hi', 'te') DEFAULT 'en';
```

---

## Integration Services

### Payment Service

```typescript
// server/_core/payment.ts

import Razorpay from 'razorpay';

export class PaymentService {
  private razorpay: Razorpay;

  constructor() {
    this.razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });
  }

  async createIntent(data: {
    amount: number;
    currency: string;
    method: string;
    orderId: number;
    userId: number;
  }) {
    const options = {
      amount: data.amount * 100, // Convert to paise
      currency: data.currency,
      receipt: `order_${data.orderId}`,
      payment_capture: 1,
    };

    const order = await this.razorpay.orders.create(options);
    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    };
  }

  async verifyPayment(paymentId: string, orderId: string, signature: string) {
    const crypto = require('crypto');
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    return generatedSignature === signature;
  }

  async refund(paymentId: string, amount?: number) {
    const refund = await this.razorpay.payments.refund(paymentId, {
      amount: amount ? amount * 100 : undefined,
    });
    return refund;
  }
}
```

### Search Service (Elasticsearch)

```typescript
// server/_core/search.ts

import { Client } from '@elastic/elasticsearch';

export class SearchService {
  private client: Client;

  constructor() {
    this.client = new Client({
      node: process.env.ELASTICSEARCH_URL!,
    });
  }

  async search(
    query: string,
    filters?: {
      categoryId?: number;
      brandId?: number;
      priceRange?: [number, number];
    },
    options?: { page: number; limit: number }
  ) {
    const { page = 1, limit = 20 } = options || {};

    const searchQuery: any = {
      index: 'products',
      body: {
        query: {
          bool: {
            must: [
              {
                multi_match: {
                  query,
                  fields: ['name^3', 'description'],
                  fuzziness: 'AUTO',
                },
              },
            ],
          },
        },
        from: (page - 1) * limit,
        size: limit,
      },
    };

    if (filters?.categoryId) {
      searchQuery.body.query.bool.must.push({
        term: { categoryId: filters.categoryId },
      });
    }

    if (filters?.priceRange) {
      searchQuery.body.query.bool.must.push({
        range: {
          price: {
            gte: filters.priceRange[0],
            lte: filters.priceRange[1],
          },
        },
      });
    }

    const result = await this.client.search(searchQuery);
    return {
      products: result.body.hits.hits.map((hit: any) => hit._source),
      total: result.body.hits.total.value,
      page,
      limit,
    };
  }

  async indexProduct(product: any) {
    await this.client.index({
      index: 'products',
      id: product.id.toString(),
      body: product,
    });
  }
}
```

---

## Error Handling

### Custom Error Classes

```typescript
// shared/_core/errors.ts

export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 'NOT_FOUND', 404);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR', 400);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 'UNAUTHORIZED', 401);
  }
}

export class PaymentError extends AppError {
  constructor(message: string) {
    super(message, 'PAYMENT_ERROR', 402);
  }
}
```

### Error Handler Middleware

```typescript
// server/_core/trpc.ts

export const errorFormatter: ErrorFormatter = ({ error, shape }) => {
  if (error.cause instanceof AppError) {
    return {
      ...shape,
      data: {
        ...shape.data,
        code: error.cause.code,
        statusCode: error.cause.statusCode,
      },
      message: error.cause.message,
    };
  }
  return shape;
};
```

---

**Document Version:** 1.0  
**Last Updated:** January 2026

