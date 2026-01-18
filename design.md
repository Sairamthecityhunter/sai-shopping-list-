# Shopping List App - Interface Design

## Design Philosophy
This app follows Apple Human Interface Guidelines (HIG) for a native iOS feel. The design prioritizes **one-handed usage** in **portrait orientation (9:16)** with a focus on quick item entry and effortless list management.

## Screen List

### 1. Home Screen (Shopping List)
**Primary Content:**
- List of shopping items grouped by category
- Each item shows: checkbox, item name, category badge
- Empty state with friendly illustration and "Add Item" prompt

**Functionality:**
- Tap checkbox to mark item complete/incomplete
- Swipe left on item to delete
- Pull-to-refresh to reload list
- Floating action button (FAB) to add new item
- Filter toggle to show/hide completed items

### 2. Add/Edit Item Sheet
**Primary Content:**
- Modal bottom sheet (iOS-style)
- Text input for item name
- Category selector (segmented control or picker)
- Save/Cancel buttons

**Functionality:**
- Auto-focus on item name input
- Quick category selection
- Keyboard "Done" button submits form
- Dismiss by swiping down or tapping Cancel

### 3. Categories Tab (Optional Management)
**Primary Content:**
- List of all categories with item counts
- Default categories: Produce, Dairy, Meat, Bakery, Pantry, Frozen, Other

**Functionality:**
- View items by category
- Add custom categories
- Edit/delete custom categories

## Key User Flows

### Flow 1: Add New Item
1. User taps floating "+" button on home screen
2. Bottom sheet slides up with item form
3. User types item name (e.g., "Milk")
4. User selects category (e.g., "Dairy")
5. User taps "Add" or keyboard "Done"
6. Sheet dismisses, item appears in list under Dairy category
7. Haptic feedback confirms addition

### Flow 2: Complete Item
1. User taps checkbox next to item
2. Item animates with strikethrough text
3. Item moves to bottom of list (or hides if filter active)
4. Light haptic feedback

### Flow 3: Delete Item
1. User swipes left on item
2. Red delete button appears
3. User taps delete
4. Item animates out with fade
5. Medium haptic feedback

### Flow 4: View by Category
1. User scrolls through home screen
2. Items are grouped by category headers
3. Each category section is collapsible (optional)

## Color Choices

**Brand Colors:**
- **Primary**: Fresh green (#10B981) - represents fresh groceries, positive action
- **Background**: Clean white (#FFFFFF) in light mode, dark gray (#151718) in dark mode
- **Surface**: Light gray (#F5F5F5) for cards in light mode
- **Accent**: Warm orange (#F59E0B) for category badges
- **Success**: Green (#22C55E) for completed items
- **Error**: Red (#EF4444) for delete actions

**Category Badge Colors:**
- Produce: Green (#10B981)
- Dairy: Blue (#3B82F6)
- Meat: Red (#EF4444)
- Bakery: Orange (#F59E0B)
- Pantry: Purple (#8B5CF6)
- Frozen: Cyan (#06B6D4)
- Other: Gray (#6B7280)

## Layout Patterns

### List Item Layout
```
[✓] Milk                    [Dairy]
    ↑                         ↑
  checkbox              category badge
```

### Category Section Header
```
━━━ Dairy (3 items) ━━━
```

### Floating Action Button
- Position: Bottom-right corner, 16px from edges
- Size: 56x56px circle
- Icon: Plus symbol
- Color: Primary green with white icon
- Shadow: Subtle elevation

## Interaction Design

**Press Feedback:**
- Checkbox: Scale 0.95 + light haptic
- Add button (FAB): Scale 0.97 + medium haptic
- List items: Opacity 0.7 on press
- Delete action: Medium haptic on confirm

**Animations:**
- Item add: Fade in + slide from top (200ms)
- Item complete: Strikethrough animation (150ms)
- Item delete: Fade out + slide left (200ms)
- Sheet present/dismiss: Spring animation (300ms)

## Data Storage
- **Local-first**: Use AsyncStorage for all shopping list data
- **No backend required**: All data stored on device
- **Data structure**: JSON array of items with id, name, category, completed, createdAt

## Typography
- **Item names**: 16px, medium weight
- **Category badges**: 12px, semibold, uppercase
- **Section headers**: 14px, bold, uppercase
- **Empty state**: 18px for title, 14px for description
