# 🎨 FreshBazaar - Detailed Wireframes & User Flows

## Table of Contents
1. [Mobile App Wireframes](#mobile-app-wireframes)
2. [User Flows](#user-flows)
3. [Interaction Patterns](#interaction-patterns)
4. [Screen Specifications](#screen-specifications)

---

## Mobile App Wireframes

### 1. Splash & Onboarding

#### Splash Screen
```
┌─────────────────────────────────────┐
│                                     │
│                                     │
│         [FreshBazaar Logo]          │
│         🛒 Fresh Indian Groceries   │
│                                     │
│                                     │
│         Loading...                  │
│                                     │
└─────────────────────────────────────┘
```

#### Onboarding Flow (3 screens)
```
Screen 1: Welcome
┌─────────────────────────────────────┐
│ [Skip]                              │
│                                     │
│    [Illustration: Shopping Cart]    │
│                                     │
│  Fresh Indian Groceries             │
│  Delivered to Your Doorstep         │
│                                     │
│  Authentic products from trusted    │
│  Indian grocery stores              │
│                                     │
│  [● ○ ○]  [Next →]                 │
└─────────────────────────────────────┘

Screen 2: Features
┌─────────────────────────────────────┐
│ [Skip]                              │
│                                     │
│    [Illustration: Fast Delivery]    │
│                                     │
│  Fast & Reliable Delivery           │
│                                     │
│  Get your groceries delivered       │
│  within 2 hours                     │
│                                     │
│  [○ ● ○]  [← Back]  [Next →]       │
└─────────────────────────────────────┘

Screen 3: Language Selection
┌─────────────────────────────────────┐
│                                     │
│    [Illustration: Languages]        │
│                                     │
│  Choose Your Language               │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ (•) English                  │  │
│  │ ( ) हिंदी (Hindi)            │  │
│  │ ( ) తెలుగు (Telugu)          │  │
│  └───────────────────────────────┘  │
│                                     │
│  [○ ○ ●]  [← Back]  [Get Started]  │
└─────────────────────────────────────┘
```

---

### 2. Home Screen (Browse)

#### Layout Structure
```
┌─────────────────────────────────────┐
│ [☰] FreshBazaar    [🔔] [👤]       │ ← Header (Sticky)
├─────────────────────────────────────┤
│ [🔍 Search Indian groceries...]     │ ← Search Bar
├─────────────────────────────────────┤
│ [📍] Deliver to: Home ▼            │ ← Location Selector
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ 🎉 Diwali Sale - Up to 50% OFF  │ │ ← Promotional Banner
│ │    [Shop Now →]                 │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ Categories                          │ ← Category Scroll (Horizontal)
│ ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐      │
│ │🥬│ │🥛│ │🌶️│ │🍪│ │🥤│ │🍚│      │
│ │Sta│ │Dai│ │Spi│ │Sna│ │Bev│ │Pant││
│ └──┘ └──┘ └──┘ └──┘ └──┘ └──┘      │
├─────────────────────────────────────┤
│ Deals of the Day                    │ ← Product Grid
│ ┌──────┐ ┌──────┐ ┌──────┐          │
│ │[img] │ │[img] │ │[img] │          │
│ │₹199  │ │₹299  │ │₹149  │          │
│ │-25%  │ │-30%  │ │-20%  │          │
│ │Basma│ │Ghee  │ │Masala│          │
│ │ti   │ │      │ │      │          │
│ └──────┘ └──────┘ └──────┘          │
├─────────────────────────────────────┤
│ Popular Brands                      │ ← Brand Scroll
│ [Tata] [Amul] [MDH] [Haldiram]     │
│ [More →]                            │
├─────────────────────────────────────┤
│ Festival Collections                │ ← Collection Cards
│ ┌─────────────────────────────────┐ │
│ │ [Diwali] [Holi] [Raksha]        │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
     [🏠] [🔍] [🛒] [📦] [👤]        ← Bottom Tab Bar
```

#### Product Card Component
```
┌─────────────────┐
│   [Product      │
│    Image]        │
│                 │
│  [Save ₹50]     │ ← Discount Badge
│                 │
├─────────────────┤
│ ⭐ 4.5 (234)    │ ← Rating
│                 │
│ Basmati Rice    │ ← Product Name
│ 1kg             │
│                 │
│ ₹299  ₹349      │ ← Price
│                 │
│ [Add to Cart]   │ ← CTA Button
└─────────────────┘
```

---

### 3. Search & Filters

#### Search Results Screen
```
┌─────────────────────────────────────┐
│ [←] Search: "basmati rice"           │
├─────────────────────────────────────┤
│ [Filter] [Sort: Relevance ▼]       │ ← Filter Bar
├─────────────────────────────────────┤
│ 234 results found                    │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ [img] Tata Basmati Rice 1kg      │ │
│ │ ₹299  ₹349  ⭐ 4.5 (234)        │ │
│ │ FreshMart Store                  │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ [img] India Gate Basmati 1kg    │ │
│ │ ₹249  ₹299  ⭐ 4.3 (189)        │ │
│ │ SpiceLand Store                 │ │
│ └─────────────────────────────────┘ │
│ [More results...]                    │
└─────────────────────────────────────┘
```

#### Filter Sheet (Bottom Sheet)
```
┌─────────────────────────────────────┐
│ Filters                    [Clear]  │
├─────────────────────────────────────┤
│ Price Range                          │
│ ₹0 ──────●─────────────── ₹5000     │
│ ₹100 - ₹500                          │
├─────────────────────────────────────┤
│ Brand                                │
│ ☑ Tata                              │
│ ☐ India Gate                        │
│ ☐ Kohinoor                          │
│ [Show More]                         │
├─────────────────────────────────────┤
│ Category                             │
│ ☑ Staples                           │
│ ☐ Spices                            │
├─────────────────────────────────────┤
│ Dietary                              │
│ ☐ Vegan                             │
│ ☐ Gluten-Free                       │
├─────────────────────────────────────┤
│ Availability                         │
│ ☑ In Stock                          │
│ ☐ Express Delivery                  │
├─────────────────────────────────────┤
│ [Apply Filters]                      │
└─────────────────────────────────────┘
```

---

### 4. Product Detail

#### Full Screen Layout
```
┌─────────────────────────────────────┐
│ [←]                    [❤️] [🛒]    │ ← Header
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │                                 │ │
│ │    [Product Image Gallery]      │ │
│ │    Swipe for more images        │ │
│ │    [1/5]                        │ │
│ │                                 │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ ⭐ 4.5 (234 reviews)                │ ← Rating
│                                     │
│ ₹299  ₹399                          │ ← Price
│ Save ₹100 (25% OFF)                 │
│                                     │
│ Tata Basmati Rice 1kg                │ ← Product Name
│ Premium long grain basmati rice     │ ← Description
│                                     │
│ Sold by: FreshMart Store            │ ← Vendor Info
│ ⭐ 4.6  •  2.5k orders              │
│                                     │
│ ───────────────────────────────────  │
│ 📦 In Stock (50+ available)         │ ← Stock Status
│ 🚚 Free delivery on orders ₹500+    │ ← Delivery Info
│ ⏰ Express delivery available        │
│ ───────────────────────────────────  │
│                                     │
│ Quantity: [−] 1 [+]                 │ ← Quantity Selector
│                                     │
│ ───────────────────────────────────  │
│ Product Details                      │ ← Tabs
│ Specifications | Reviews | Related  │
│ ───────────────────────────────────  │
│                                     │
│ • Premium Basmati Rice              │ ← Details Content
│ • Long grain, aromatic              │
│ • Best before: 12 months            │
│ • Net weight: 1kg                   │
│                                     │
│ ───────────────────────────────────  │
│                                     │
│ [Add to Cart]  [Buy Now]            │ ← CTA Buttons
└─────────────────────────────────────┘
```

#### Reviews Tab
```
┌─────────────────────────────────────┐
│ Reviews (234)                       │
│ ─────────────────────────────────── │
│ Overall Rating                      │
│ ⭐⭐⭐⭐⭐ 4.5                      │
│                                     │
│ 5⭐ (150) ████████████              │
│ 4⭐ (60)  █████                     │
│ 3⭐ (15)  █                         │
│ 2⭐ (5)   ░                         │
│ 1⭐ (4)   ░                         │
│ ─────────────────────────────────── │
│                                     │
│ ⭐⭐⭐⭐⭐ Great quality!            │
│ John D. • Verified Purchase         │
│ Very good basmati rice, aromatic... │
│ [Read More]                         │
│                                     │
│ ⭐⭐⭐⭐ Good value for money        │
│ Sarah M. • Verified Purchase        │
│ Nice quality, fast delivery...      │
│                                     │
│ [Write a Review]                    │
└─────────────────────────────────────┘
```

---

### 5. Cart Screen

#### Multi-Vendor Cart Layout
```
┌─────────────────────────────────────┐
│ [←] Shopping Cart (3 items)         │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ FreshMart Store                 │ │ ← Vendor Group
│ │ ┌─────────────────────────────┐ │ │
│ │ │ [img] Basmati Rice          │ │ │
│ │ │ ₹299 × 2 = ₹598            │ │ │
│ │ │ [−] 2 [+] [🗑️]             │ │ │
│ │ └─────────────────────────────┘ │ │
│ │ ┌─────────────────────────────┐ │ │
│ │ │ [img] Ghee 500g            │ │ │
│ │ │ ₹299 × 1 = ₹299            │ │ │
│ │ │ [−] 1 [+] [🗑️]             │ │ │
│ │ └─────────────────────────────┘ │ │
│ │ Subtotal: ₹897                   │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ SpiceLand Store                 │ │ ← Another Vendor
│ │ ┌─────────────────────────────┐ │ │
│ │ │ [img] MDH Garam Masala      │ │ │
│ │ │ ₹149 × 1 = ₹149            │ │ │
│ │ │ [−] 1 [+] [🗑️]             │ │ │
│ │ └─────────────────────────────┘ │ │
│ │ Subtotal: ₹149                   │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ Price Details                        │ ← Summary
│ ───────────────────────────────────  │
│ Subtotal: ₹1,046                     │
│ Delivery: ₹50                        │
│ Discount: -₹100                      │
│ ───────────────────────────────────  │
│ Total: ₹996                          │
│ ───────────────────────────────────  │
│                                     │
│ [Proceed to Checkout]                │ ← CTA
└─────────────────────────────────────┘
```

---

### 6. Checkout Flow

#### Step 1: Address Selection
```
┌─────────────────────────────────────┐
│ [←] Checkout                         │
├─────────────────────────────────────┤
│ Delivery Address                     │
│ ┌─────────────────────────────────┐ │
│ │ 🏠 Home                         │ │
│ │ John Doe                        │ │
│ │ 123 Main Street                 │ │
│ │ Andheri West, Mumbai 400053     │ │
│ │ +91 98765 43210                 │ │
│ │ [Change]                        │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ 🏢 Work                         │ │
│ │ John Doe                        │ │
│ │ 456 Business Park               │ │
│ │ [Select]                        │ │
│ └─────────────────────────────────┘ │
│                                     │
│ [+ Add New Address]                 │
├─────────────────────────────────────┤
│ Delivery Instructions                │
│ [Leave at door] [Call before]       │
│ [Custom instructions...]             │
├─────────────────────────────────────┤
│ [Continue to Payment →]              │
└─────────────────────────────────────┘
```

#### Step 2: Payment Method
```
┌─────────────────────────────────────┐
│ [←] Payment Method                   │
├─────────────────────────────────────┤
│ Select Payment Method                │
│ ┌─────────────────────────────────┐ │
│ │ (•) 💳 Cash on Delivery         │ │
│ │     Pay when you receive         │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ ( ) 💰 UPI                      │ │
│ │     Pay via UPI apps            │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ ( ) 💳 Credit/Debit Card       │ │
│ │     Visa, Mastercard, RuPay     │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ ( ) 🏦 Net Banking              │ │
│ │     All major banks             │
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

#### Step 3: Order Confirmation
```
┌─────────────────────────────────────┐
│                                     │
│         [✓] Order Placed!           │
│                                     │
│    Order #FRB123456                 │
│                                     │
│    Estimated Delivery                │
│    Today, 6:00 PM - 7:00 PM         │
│                                     │
│ ─────────────────────────────────── │
│                                     │
│ [Track Order] [Continue Shopping]   │
│                                     │
└─────────────────────────────────────┘
```

---

### 7. Order Tracking

#### Live Tracking Screen
```
┌─────────────────────────────────────┐
│ [←] Order #FRB123456                 │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ Order Confirmed ✓              │ │ ← Timeline
│ │ Preparing your order...         │ │
│ │ Out for delivery                │ │
│ │ Delivered                        │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ Estimated Delivery                   │
│ 🕐 Today, 6:00 PM - 7:00 PM         │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ [📍] Live Tracking              │ │ ← Map View
│ │                                 │ │
│ │    [Map with driver location]   │ │
│ │                                 │ │
│ │ Driver: Rajesh                  │ │
│ │ Vehicle: Bike                  │ │
│ │ [View Full Map]                 │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ Order Details                        │
│ Basmati Rice × 2                    │
│ Ghee × 1                            │
│ ───────────────────────────────────  │
│ Total: ₹1,096                        │
│ Payment: Cash on Delivery            │
│ ───────────────────────────────────  │
│                                     │
│ [📞 Contact Driver] [💬 Support]    │
└─────────────────────────────────────┘
```

---

### 8. Profile & Settings

#### Profile Screen
```
┌─────────────────────────────────────┐
│ [←] Profile                           │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │        [Profile Photo]          │ │
│ │        John Doe                 │ │
│ │        john@example.com         │ │
│ │        +91 98765 43210          │ │
│ │        [Edit Profile]           │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│ 🛒 My Orders                         │
│ ❤️ Wishlist (12 items)              │
│ 📍 Saved Addresses (2)               │
│ 💳 Payment Methods                  │
│ ⭐ My Reviews                        │
│ 🎁 FreshBazaar Premium              │
│    [Upgrade Now]                     │
├─────────────────────────────────────┤
│ ⚙️ Settings                          │
│ 🌐 Language: English ▼              │
│ 🔔 Notifications                    │
│ 📞 Support & Help                    │
│ 📄 Terms & Privacy                  │
│ 🚪 Logout                            │
└─────────────────────────────────────┘
```

---

## User Flows

### Flow 1: Browse & Add to Cart
```
1. User opens app → Home Screen
2. Scrolls through categories
3. Taps "Staples" category
4. Sees product list
5. Taps product card → Product Detail
6. Reviews product details & reviews
7. Selects quantity: 2
8. Taps "Add to Cart"
9. Cart badge updates (1 → 3 items)
10. Returns to home
```

### Flow 2: Search & Filter
```
1. User taps search bar
2. Types "basmati rice"
3. Sees search suggestions
4. Taps "basmati rice"
5. Views search results (234 items)
6. Taps "Filter"
7. Sets price range: ₹100-₹500
8. Selects brand: Tata
9. Taps "Apply Filters"
10. Views filtered results (45 items)
```

### Flow 3: Complete Purchase
```
1. User views cart (3 items)
2. Reviews items & total
3. Taps "Proceed to Checkout"
4. Selects delivery address
5. Adds delivery instructions
6. Taps "Continue to Payment"
7. Selects "Cash on Delivery"
8. Reviews order summary
9. Taps "Place Order"
10. Sees order confirmation
11. Receives order number
12. Taps "Track Order"
```

### Flow 4: Track Order
```
1. User taps "My Orders"
2. Sees order list
3. Taps order #FRB123456
4. Views order details
5. Sees tracking timeline
6. Views live map with driver location
7. Receives push notification: "Out for delivery"
8. Taps notification → Tracking screen
9. Sees driver approaching
10. Receives delivery confirmation
```

---

## Interaction Patterns

### Gestures
- **Swipe Left**: Remove from cart / Delete item
- **Swipe Right**: Add to wishlist
- **Pull Down**: Refresh list
- **Long Press**: Quick actions menu
- **Pinch**: Zoom product images

### Animations
- **Product Card**: Fade in + slide up (200ms)
- **Add to Cart**: Button pulse + badge bounce
- **Order Status**: Timeline progress animation
- **Map Marker**: Pulse animation for live tracking
- **Loading**: Skeleton screens for content

### Feedback
- **Haptic**: Light tap on button press
- **Visual**: Button scale (0.97) on press
- **Audio**: Success sound on order placement
- **Toast**: Success/error messages

---

## Screen Specifications

### Dimensions
- **Screen Size**: 375×812 (iPhone X standard)
- **Safe Area**: Top 44px, Bottom 34px
- **Tab Bar Height**: 80px
- **Header Height**: 60px

### Spacing
- **Screen Padding**: 16px
- **Card Padding**: 16px
- **Item Spacing**: 12px
- **Section Spacing**: 24px

### Component Sizes
- **Product Card**: 160×240px
- **Button Height**: 48px
- **Input Height**: 48px
- **FAB Size**: 56×56px
- **Badge Height**: 24px

---

**Document Version:** 1.0  
**Last Updated:** January 2026

