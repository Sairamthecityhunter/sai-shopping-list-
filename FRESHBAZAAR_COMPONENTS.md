# 🧩 FreshBazaar - Component Specifications

## Table of Contents
1. [Component Library](#component-library)
2. [Component Props](#component-props)
3. [State Management](#state-management)
4. [Styling Guidelines](#styling-guidelines)

---

## Component Library

### 1. Product Components

#### ProductCard
**Purpose**: Display product in grid/list view

**Props**:
```typescript
interface ProductCardProps {
  product: {
    id: number;
    name: string;
    price: number;
    discountPrice?: number;
    imageUrl: string;
    rating: number;
    reviewCount: number;
    vendorName: string;
    inStock: boolean;
  };
  onPress?: () => void;
  onAddToCart?: () => void;
  onAddToWishlist?: () => void;
  variant?: 'grid' | 'list';
}
```

**Usage**:
```tsx
<ProductCard
  product={product}
  variant="grid"
  onPress={() => navigate(`/product/${product.id}`)}
  onAddToCart={() => addToCart(product.id)}
/>
```

---

#### ProductDetail
**Purpose**: Full product detail view

**Props**:
```typescript
interface ProductDetailProps {
  productId: number;
  onAddToCart: (quantity: number) => void;
  onBuyNow: (quantity: number) => void;
}
```

**Features**:
- Image gallery with swipe
- Price display with discount
- Rating & reviews
- Vendor information
- Stock status
- Quantity selector
- Add to cart / Buy now buttons
- Related products

---

#### ProductImageGallery
**Purpose**: Swipeable product images

**Props**:
```typescript
interface ProductImageGalleryProps {
  images: string[];
  currentIndex?: number;
  onIndexChange?: (index: number) => void;
}
```

---

#### ProductReviews
**Purpose**: Display and manage reviews

**Props**:
```typescript
interface ProductReviewsProps {
  productId: number;
  rating: number;
  reviewCount: number;
  canReview: boolean; // User can write review
  onReviewSubmit?: (review: Review) => void;
}
```

---

### 2. Cart Components

#### CartItem
**Purpose**: Individual cart item display

**Props**:
```typescript
interface CartItemProps {
  item: {
    id: number;
    productId: number;
    name: string;
    imageUrl: string;
    price: number;
    quantity: number;
    vendorName: string;
  };
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}
```

---

#### CartStoreGroup
**Purpose**: Group cart items by vendor

**Props**:
```typescript
interface CartStoreGroupProps {
  vendor: {
    id: number;
    name: string;
  };
  items: CartItem[];
  subtotal: number;
  onItemUpdate: (itemId: number, quantity: number) => void;
  onItemRemove: (itemId: number) => void;
}
```

---

#### CartSummary
**Purpose**: Price breakdown and totals

**Props**:
```typescript
interface CartSummaryProps {
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  onCheckout: () => void;
}
```

---

### 3. Checkout Components

#### AddressSelector
**Purpose**: Select or add delivery address

**Props**:
```typescript
interface AddressSelectorProps {
  addresses: Address[];
  selectedAddressId?: number;
  onSelect: (addressId: number) => void;
  onAddNew: () => void;
  onEdit: (addressId: number) => void;
}
```

---

#### PaymentMethodSelector
**Purpose**: Select payment method

**Props**:
```typescript
interface PaymentMethodSelectorProps {
  selectedMethod?: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
  availableMethods: PaymentMethod[];
}

type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod' | 'wallet';
```

---

#### OrderSummary
**Purpose**: Final order review before placement

**Props**:
```typescript
interface OrderSummaryProps {
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  address: Address;
  paymentMethod: PaymentMethod;
}
```

---

### 4. Order Components

#### OrderCard
**Purpose**: Display order in list

**Props**:
```typescript
interface OrderCardProps {
  order: {
    id: number;
    orderNumber: string;
    status: OrderStatus;
    total: number;
    itemCount: number;
    createdAt: Date;
    estimatedDelivery?: Date;
  };
  onPress: () => void;
}

type OrderStatus = 
  | 'pending' 
  | 'confirmed' 
  | 'preparing' 
  | 'ready' 
  | 'out_for_delivery' 
  | 'delivered' 
  | 'cancelled';
```

---

#### OrderTrackingTimeline
**Purpose**: Visual order status timeline

**Props**:
```typescript
interface OrderTrackingTimelineProps {
  status: OrderStatus;
  statusHistory: {
    status: OrderStatus;
    timestamp: Date;
    message?: string;
  }[];
}
```

---

#### OrderMapView
**Purpose**: Live delivery tracking map

**Props**:
```typescript
interface OrderMapViewProps {
  orderId: number;
  deliveryAddress: {
    latitude: number;
    longitude: number;
  };
  driverLocation?: {
    latitude: number;
    longitude: number;
  };
  onDriverContact?: () => void;
}
```

---

### 5. Search Components

#### SearchBar
**Purpose**: Product search input

**Props**:
```typescript
interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  showSuggestions?: boolean;
  suggestions?: string[];
}
```

---

#### FilterSheet
**Purpose**: Bottom sheet with filter options

**Props**:
```typescript
interface FilterSheetProps {
  visible: boolean;
  onClose: () => void;
  filters: {
    priceRange: [number, number];
    brands: number[];
    categories: number[];
    dietary: string[];
    availability: string[];
  };
  onApply: (filters: Filters) => void;
  onClear: () => void;
}
```

---

#### SearchResults
**Purpose**: Display search results

**Props**:
```typescript
interface SearchResultsProps {
  query: string;
  results: Product[];
  totalResults: number;
  isLoading: boolean;
  onProductPress: (productId: number) => void;
  onLoadMore?: () => void;
}
```

---

### 6. Category Components

#### CategoryGrid
**Purpose**: Display categories in grid

**Props**:
```typescript
interface CategoryGridProps {
  categories: Category[];
  onCategoryPress: (categoryId: number) => void;
  columns?: number;
}

interface Category {
  id: number;
  name: string;
  icon: string;
  imageUrl?: string;
  productCount?: number;
}
```

---

#### CategoryCard
**Purpose**: Individual category card

**Props**:
```typescript
interface CategoryCardProps {
  category: Category;
  onPress: () => void;
  variant?: 'icon' | 'image';
}
```

---

### 7. Vendor Components

#### VendorCard
**Purpose**: Display vendor/store info

**Props**:
```typescript
interface VendorCardProps {
  vendor: {
    id: number;
    name: string;
    rating: number;
    totalOrders: number;
    imageUrl?: string;
    isVerified: boolean;
  };
  onPress?: () => void;
}
```

---

#### VendorInfo
**Purpose**: Detailed vendor information

**Props**:
```typescript
interface VendorInfoProps {
  vendorId: number;
  showProducts?: boolean;
}
```

---

### 8. UI Components

#### Button
**Purpose**: Reusable button component

**Props**:
```typescript
interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
}
```

**Variants**:
- `primary`: Green background, white text
- `secondary`: White background, green border
- `ghost`: Transparent, green text
- `destructive`: Red background, white text

---

#### Input
**Purpose**: Text input field

**Props**:
```typescript
interface InputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}
```

---

#### Badge
**Purpose**: Small label/badge

**Props**:
```typescript
interface BadgeProps {
  text: string;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  size?: 'small' | 'medium';
}
```

---

#### Rating
**Purpose**: Star rating display

**Props**:
```typescript
interface RatingProps {
  value: number; // 0-5
  maxValue?: number;
  size?: 'small' | 'medium' | 'large';
  showValue?: boolean;
  showCount?: boolean;
  count?: number;
  readonly?: boolean;
  onRate?: (value: number) => void;
}
```

---

#### Loading
**Purpose**: Loading indicators

**Props**:
```typescript
interface LoadingProps {
  size?: 'small' | 'medium' | 'large';
  color?: string;
  text?: string;
}

// Skeleton Loader
interface SkeletonProps {
  width: number | string;
  height: number | string;
  variant?: 'rect' | 'circle';
}
```

---

## State Management

### Redux Store Structure

```typescript
interface RootState {
  // Product Catalog
  products: {
    items: Product[];
    featured: Product[];
    categories: Category[];
    brands: Brand[];
    loading: boolean;
    error: string | null;
  };

  // Cart
  cart: {
    items: CartItem[];
    groupedByVendor: Record<number, CartItem[]>;
    subtotal: number;
    deliveryFee: number;
    discount: number;
    total: number;
    loading: boolean;
  };

  // Orders
  orders: {
    list: Order[];
    current: Order | null;
    tracking: TrackingInfo | null;
    loading: boolean;
  };

  // User
  user: {
    profile: User | null;
    addresses: Address[];
    wishlist: number[]; // Product IDs
    preferences: UserPreferences;
    isPremium: boolean;
  };

  // Search
  search: {
    query: string;
    results: Product[];
    filters: Filters;
    suggestions: string[];
    loading: boolean;
  };

  // UI
  ui: {
    language: 'en' | 'hi' | 'te';
    theme: 'light' | 'dark';
    notifications: Notification[];
  };
}
```

### Actions

```typescript
// Product Actions
const productActions = {
  fetchProducts: (filters?: Filters) => void;
  fetchProduct: (id: number) => void;
  searchProducts: (query: string) => void;
};

// Cart Actions
const cartActions = {
  addToCart: (productId: number, quantity: number) => void;
  updateCartItem: (itemId: number, quantity: number) => void;
  removeFromCart: (itemId: number) => void;
  clearCart: () => void;
};

// Order Actions
const orderActions = {
  createOrder: (orderData: OrderData) => Promise<Order>;
  fetchOrders: () => void;
  trackOrder: (orderId: number) => void;
  cancelOrder: (orderId: number) => void;
};
```

---

## Styling Guidelines

### Theme Configuration

```typescript
const theme = {
  colors: {
    primary: {
      50: '#F0FDF4',
      500: '#10B981',
      600: '#059669',
    },
    gray: {
      50: '#F9FAFB',
      100: '#F3F4F6',
      500: '#6B7280',
      900: '#111827',
    },
    success: '#22C55E',
    error: '#EF4444',
    warning: '#F59E0B',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  typography: {
    fontFamily: {
      sans: 'Inter',
      hindi: 'Noto Sans Devanagari',
      telugu: 'Noto Sans Telugu',
    },
    fontSize: {
      xs: 12,
      sm: 14,
      base: 16,
      lg: 18,
      xl: 20,
      '2xl': 24,
    },
  },
};
```

### Component Styling Patterns

```typescript
// Using Tailwind/NativeWind
<ProductCard className="bg-white rounded-lg p-4 shadow-sm">
  <Image className="w-full h-48 rounded-md mb-2" />
  <Text className="text-lg font-semibold text-gray-900">
    {product.name}
  </Text>
  <View className="flex-row items-center justify-between mt-2">
    <Text className="text-xl font-bold text-primary-500">
      ₹{product.price}
    </Text>
    <Button variant="primary" size="small">
      Add to Cart
    </Button>
  </View>
</ProductCard>
```

---

**Document Version:** 1.0  
**Last Updated:** January 2026

