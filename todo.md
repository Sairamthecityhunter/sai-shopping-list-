# Project TODO

## Core Features
- [x] Data model and AsyncStorage setup for shopping items
- [x] Home screen with shopping list display
- [x] Item component with checkbox and category badge
- [x] Add item bottom sheet modal
- [x] Category selection in add item form
- [x] Mark item complete/incomplete functionality
- [x] Swipe-to-delete item functionality
- [x] Filter toggle to show/hide completed items
- [x] Group items by category with section headers
- [x] Empty state UI when no items exist
- [x] Haptic feedback for interactions
- [x] Custom app logo and branding
- [x] Update app.config.ts with app name and logo

## Quantity and Unit Feature
- [x] Update ShoppingItem type to include quantity and unit fields
- [x] Add quantity and unit inputs to AddItemSheet
- [x] Display quantity and unit in ShoppingItem component
- [x] Update storage tests for new fields
- [x] Ensure backward compatibility with existing data

## Item Editing Feature
- [x] Create EditItemSheet component (reuse/extend AddItemSheet)
- [x] Add tap-to-edit functionality on ShoppingItem
- [x] Implement edit item handler in home screen
- [x] Update storage with edit capability (already supported)
- [x] Add tests for item editing

## Multiple Shopping Lists Feature
- [x] Create ShoppingList type with id, name, items array
- [x] Update storage to manage multiple lists
- [x] Add lists tab for viewing all lists
- [x] Implement create list functionality
- [x] Implement rename list functionality
- [x] Implement delete list functionality
- [x] Add list selection and navigation
- [x] Update home screen to show current list
- [x] Add tests for list management

## List Sharing Feature
- [x] Create share code generation (unique 6-8 character codes)
- [x] Add share_code and shared_by fields to ShoppingList type
- [x] Implement share/unshare list in storage
- [x] Create share list modal UI
- [x] Add copy-to-clipboard functionality
- [x] Implement share link generation with deep linking
- [x] Add share button to Lists tab
- [x] Add tests for sharing functionality

## Collaborative Editing Feature
- [x] Create database schema for shared lists and collaborators
- [x] Implement backend API endpoints for list operations
- [x] Add user authentication and session tracking
- [x] Create real-time sync mechanism with polling (3-second intervals)
- [x] Add collaborator list display in UI
- [x] Show real-time updates from other users
- [ ] Implement conflict resolution for concurrent edits
- [ ] Add user presence indicators (who's viewing/editing)
- [x] Implement tests for collaborative features
