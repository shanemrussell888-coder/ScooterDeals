# Design Guidelines: ScooterDeal Finder App

## Design Approach
**System**: Material Design with Google Maps-inspired patterns
**Rationale**: Location-based utility app requiring fast information access, familiar map interactions, and mobile-first optimization. Drawing inspiration from Google Maps, Citymapper, and Uber for proven location-based UX patterns.

## Core Design Principles
1. **Speed First**: Minimal taps to view deals and pricing
2. **Scannable Information**: Quick visual hierarchy for price comparison
3. **Location-Centric**: Map as primary interface with seamless list toggle
4. **Trust Building**: Clear pricing, no hidden fees, company credibility

## Typography System
- **Primary Font**: Inter (via Google Fonts CDN)
- **Hierarchy**:
  - Hero/Headers: font-bold text-2xl to text-4xl
  - Price Display: font-bold text-xl to text-3xl (most prominent element)
  - Body Text: font-normal text-base
  - Labels/Meta: font-medium text-sm text-gray-600

## Layout & Spacing
**Spacing Units**: Tailwind 2, 4, 6, 8, 12, 16 (p-2, m-4, gap-6, etc.)
- Map padding: p-4
- Card spacing: gap-4 between items
- Section padding: p-6 to p-8
- Button padding: px-6 py-3

## Component Library

### Navigation
- **Sticky Header**: Fixed top bar with location display, filter button, and view toggle (map/list)
- **Bottom Tab Bar** (mobile): Home, Deals, Favorites, Profile
- Height: h-16 for top, h-20 for bottom tabs

### Map Interface
- **Full-screen map** with scooter pins showing price badges
- **Price Pin Design**: Circle markers with bold price text, company logo icon
- **Cluster Markers**: When multiple scooters nearby, show "5 deals from $0"
- **Active Selection**: Expanded card overlay showing scooter details

### Cards & Lists
- **Deal Cards**: Elevated shadows (shadow-md), rounded-xl corners
  - Company logo + name
  - Bold price (prominent, green for free/$1)
  - Distance from location
  - Promotional tag if applicable ("First Ride Free", "50% Off")
  - Quick action button
- **Compact List Item**: For list view, streamlined version with same info, h-24 fixed height

### Filters & Controls
- **Filter Sheet**: Bottom drawer slide-up
  - Price range chips (Free, <$1, <$3, <$5, All)
  - Company toggles (Bird, Lime, Spin, + emerging brands)
  - Distance slider
- **View Toggle**: Segmented control (Map/List), floating above map

### Deal Highlights
- **Promotional Banner**: Top carousel showcasing best deals
  - Swipeable cards, auto-advance
  - "🎉 Free Rides Today" style messaging
  - Company branding background

### Company Profiles
- **Company Card**: When tapping on company in filters
  - Logo, name, rating
  - Current promotions listed
  - "First ride free" eligibility check
  - Link to app download

### Interactive Elements
- **Primary CTA**: bg-blue-600 rounded-lg font-semibold
- **Secondary**: border-2 border-gray-300 bg-white
- **Icon Buttons**: circular, p-3, subtle shadow

## Mobile-First Structure
- **Landing**: Map view with current location centered, nearby deals as pins
- **No Hero Image**: Dive straight into utility (map loads immediately)
- Stack filters horizontally as scrollable chips below location header
- Maintain thumb-zone access for common actions

## Animations
- **Minimal**: Smooth map transitions, card slide-ins
- **Pin Bounce**: When new scooter appears on map
- **Filter Apply**: Quick fade transition (200ms)

## Images
**Location-Based Icons**: Use Material Icons or Heroicons via CDN
- Scooter icon, location pin, filter, star (favorites), company logos
- **No hero images**: Pure utility interface prioritizes data over visuals
- **Company Logos**: Small, circular thumbnails (w-10 h-10) throughout

## Accessibility
- Touch targets minimum 44x44px
- High contrast price displays
- Location permission prompts with clear explanations
- Keyboard navigation for web version

## Key Differentiators
- **Price-first design**: Biggest, boldest element in every context
- **Emerging company discovery**: "New to your area" badge system
- **Deal expiration timers**: Count down on limited promotions
- **Multi-company comparison**: Side-by-side view for same location

This design prioritizes instant information access over visual flair, matching user intent to find the cheapest scooter fast.