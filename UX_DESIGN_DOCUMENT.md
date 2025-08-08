# DANZ App UX Design Document
## Movement. Connection. Rewards.

> **Core Philosophy**: Simple, Social, Sexy, and Web2-friendly  
> **Crypto Integration**: Hidden until needed (opt-in)

---

## 🎯 Product Vision

DANZ is a movement platform that connects dancers, facilitators, and venues through:
- **Dance classes** 💃
- **Ecstatic dance events** 🪩
- **Facilitator bookings** 🎤
- **Community connection** 🫂
- **Rewards through $DANZ** 🪙

---

## 🌀 Core User Flow Loops

### Three Simple Loops That Drive Engagement

| Flow Loop | Description | Key Actions |
|-----------|-------------|-------------|
| **1. Discovery** | Find dances, facilitators, spaces | Browse → Filter → Preview |
| **2. Participation** | Join, dance, earn $DANZ, bond | Join → Attend → Earn → Connect |
| **3. Creation** | Create events, invite, grow community | Plan → Publish → Promote → Profit |

---

## 📱 Screen-by-Screen UX Flow

### 🚀 1. Landing Screen (First Launch)

**Visual Design**
- Fullscreen dance loop video (epic movement, light, connection)
- Glassmorphic overlay with logo
- Clean, focused landing experience

**Content**
- Tagline: "Move. Connect. Earn."
- Logo: $DANZ with pulsing animation

**Actions**
- Primary: "Enter App" → Onboarding
- Secondary: Watch 30-sec explainer (modal)

**Implementation Status**: ✅ Implemented with splash screen

---

### 👋 2. Onboarding Flow (First Time Only)

**Step 1: Choose Your Vibe** (Multi-select)
- 🕺 I'm a Dancer
- 🎤 I'm a Facilitator  
- 🏠 I'm a Venue
- 🌍 I'm an Organizer

**Step 2: Quick Sign Up**
- Email or Social Login (Google, Apple, FB)
- Optional: Profile photo + dance alias
- One-tap social auth prioritized

**Step 3: Preferences** (Skippable)
- Dance styles (chips selection)
- Location/city (auto-detect + manual)
- Notifications (toggle with preview)

**Design Principles**
- Maximum 3 screens
- Skip option always visible
- Progress indicator at top
- Quick and frictionless

**Implementation Status**: ✅ AuthScreen implemented, needs role selection

---

### 🏠 3. Home Screen (Main Navigation Hub)

**Layout**: Tab-based navigation with scrollable content

**Bottom Navigation Tabs**:
1. **🔥 Explore** - Events & discovery
2. **📍 Map** - Location-based finder
3. **💬 Feed** - Social content
4. **💼 My DANZ** - Profile & rewards
5. **➕ Create** - For facilitators only

**Dashboard Widgets** (Current Implementation):
- Balance card with live indicator
- Quick actions (Start Dancing, Join Event)
- Today's activity metrics
- Trending challenges (horizontal scroll)
- Top movers leaderboard

**Implementation Status**: ✅ DashboardResponsive fully implemented

---

### 🔥 4. Explore Tab - Discovery Engine

**Sections** (Card-based, vertically scrollable):
- **Happening Today** - Time-sensitive, location-based
- **Top Facilitators** - Weekly rotation
- **Bonus Rewards** - High $DANZ events
- **Vibe of the Week** - Featured theme

**Event Card Design** (Compact):
```
[Image/Video Preview]
Title | Host
📅 Date | ⏰ Time | 📍 Location
💰 Price | 🪙 +50 DANZ | ⚡ High Energy
[Join Button]
```

**Interaction Patterns**:
- Tap card → Event details (modal)
- Swipe horizontally for more in category
- Pull to refresh for latest

**Implementation Status**: ✅ EventsScreen with collapsible featured

---

### 🗓️ 5. Event Details Page (Modal)

**Content Structure**:
```
Header:
[Cover Image/Video]
[Facilitator Avatar] by @facilitator

Main Info:
📅 Friday, Dec 30
⏰ 7:00 PM - 9:00 PM
📍 Venice Beach Studio [Get Directions]

Rewards:
🪙 Earn 50 $DANZ for attending
🎯 Bonus: +20 for bringing a friend

Attendees:
[Avatar Grid] 24 dancers going
[+Invite Friends button]

Description:
[Expandable text - tap for full]

CTAs:
[JOIN NOW - $25 or 100 $DANZ]
[Save] [Share]
```

**Payment Options** (Modal):
- 💳 Card/Apple Pay (default)
- 🪙 $DANZ tokens
- 🎟️ Voucher code

**Implementation Status**: 🚧 Needs modal implementation

---

### 🧭 6. Map Tab - Spatial Discovery

**Features**:
- Real-time event pins
- Heatmap overlay (popularity)
- Quick preview on tap
- Filter chips at top

**Filters** (Horizontal chips):
- Now | Today | This Week
- < 1 mile | < 5 miles  
- Free | < $20 | Any
- Style tags

**Implementation Status**: ❌ Not yet implemented

---

### 🫂 7. Feed Tab - Community Content

**Content Types**:
- 📹 Dance reels (30 sec max)
- 📷 Event photo albums
- 💬 Text posts with reactions
- 🏆 Achievement celebrations

**Social Features**:
- Double-tap to like
- Tag dancers → Create bonds
- Share to story (24hr)
- Save to collection

**Dance Bond Prompt**:
```
[After mutual tagging]
"You and @dancer shared the flow!
Create a Dance Bond?"
[Yes, Let's Bond!] [Maybe Later]
```

**Implementation Status**: ❌ Not yet implemented

---

### 💼 8. My DANZ - Personal Hub

**Profile Sections** (Organized with tabs and scrollable content):

**Main View**:
- Profile header (photo, name, bio)
- $DANZ balance with history chart
- Quick stats (events, bonds, streak)
- Action buttons row

**Sub-sections** (Tabs):
- **Events**: Upcoming | Past
- **Bonds**: Active connections
- **Rewards**: Achievements & badges
- **Settings**: Profile, wallet, notifications

**Wallet Integration** (Progressive):
1. Start with email/social
2. Optional: Connect Web3 wallet
3. Hidden complexity for mainstream users

**Implementation Status**: 🚧 Basic profile in WaitlistScreen

---

### 🎤 9. Create Event (Facilitators Only)

**Creation Wizard** (Step-by-step modal):

**Step 1: Basics**
- Event name
- Dance style (dropdown)
- Description (with prompts)

**Step 2: Logistics**
- Date & time (native pickers)
- Venue (search or GPS)
- Capacity limit

**Step 3: Pricing**
- Ticket price
- $DANZ rewards %
- Early bird option

**Step 4: Media**
- Cover image/video
- Gallery (optional)

**Review & Publish**:
- Preview card
- Share options
- "Publish Now" CTA

**Implementation Status**: ❌ Not yet implemented

---

### 📈 10. Rewards & Gamification

**Earning Mechanisms**:

| Action | $DANZ Earned | Frequency |
|--------|--------------|-----------|
| Attend event | 10-50 | Per event |
| Upload content | 5-20 | Daily cap |
| Create bond | 25 | Per new bond |
| Refer friend | 100 | When they join |
| Host event | 50-200 | Per event |
| Daily streak | 5-50 | Daily |

**Achievement Badges**:
- 🌱 First Dance
- 🔥 7-Day Streak  
- 💫 Super Connector (10 bonds)
- 🎭 Multi-Style Master
- 🌍 Global Mover

**Levels System**:
- Beginner (0-100 $DANZ)
- Mover (100-500)
- Groover (500-2000)
- Flow Master (2000-10000)
- Legend (10000+)

**Implementation Status**: 🚧 Basic wallet in AppContext

---

### 🌀 11. Dance Bond System

**Bond Creation Flow**:
1. Dance together at event
2. Tag each other in content
3. Both confirm bond
4. Bond NFT minted (hidden)
5. Unlock special features

**Bond Levels**:
- **Level 1**: Shared one dance
- **Level 2**: Regular dance partners (5+ events)
- **Level 3**: Co-hosted event
- **Soul Bond**: 20+ shared experiences

**Bond Benefits**:
- Exclusive event invites
- Bonus rewards when dancing together
- Special profile badges
- Access to bond-only events

**Implementation Status**: ❌ Not yet implemented

---

## 🎨 Design System

### Colors
```javascript
primary: '#FF6EC7'      // Neon Pink
secondary: '#B967FF'    // Purple
accent: '#01FFF7'       // Cyan
success: '#05FFB0'      // Green
background: '#0A0A0F'   // Deep Black
surface: '#16161F'      // Dark Surface
```

### Typography
- **Headers**: Bold, 18-24px
- **Body**: Regular, 14-16px
- **Small**: Light, 10-12px
- **Font**: System default (SF Pro, Roboto)

### Spacing
- **XS**: 4px
- **Small**: 8px
- **Medium**: 12px
- **Large**: 16px
- **XL**: 24px
- **XXL**: 32px

### Components
- **Cards**: Glassmorphic with blur
- **Buttons**: Gradient or outline
- **Modals**: 80% height max
- **Icons**: 20-24px standard

---

## 🔐 Privacy & Security

### Data Handling
- **Public**: Dance style, city, username
- **Private**: Email, payment info, exact location
- **Optional**: Real name, photo, wallet address

### Crypto Integration (Progressive)
1. **Hidden Start**: Use email, no wallet needed
2. **Soft Introduction**: Earn $DANZ automatically
3. **Optional Upgrade**: Connect wallet for advanced features
4. **Full Crypto**: Trading, staking, governance (power users)

---

## 📱 Platform Considerations

### iOS Optimization
- Native feel with React Native
- Haptic feedback on actions
- Face ID for payments
- iOS sharing sheets

### Android Adaptation
- Material design elements where appropriate
- Back button navigation
- Google Pay integration
- Adaptive icons

### Responsive Scaling
- iPhone SE to Pro Max support
- Dynamic font scaling
- Flexible layout grids
- Density-independent pixels

---

## 🚀 Launch Strategy

### Phase 1: Core Experience (MVP)
- Basic profiles
- Event discovery
- Simple payments
- $DANZ rewards

### Phase 2: Social Layer
- Feed & content
- Dance bonds
- Messaging
- Referrals

### Phase 3: Advanced Features
- Map discovery
- Facilitator tools
- Venue partnerships
- Governance

### Phase 4: Scale & Expand
- Multi-city
- Global events
- DAO structure
- Token economy

---

## 📈 Success Metrics

### User Engagement
- Daily Active Users (DAU)
- Events attended per user/month
- Content uploads per event
- Bond creation rate

### Economic Health
- $DANZ circulation velocity
- Event creation rate
- Facilitator earnings
- User retention (30/60/90 day)

### Community Growth
- Referral rate
- Bond network density
- Content engagement rate
- Community event ratio

---

## 🎯 Key UX Principles

1. **Mobile First**: Every interaction optimized for thumb reach
2. **Content Hierarchy**: Primary actions prominent, secondary content easily accessible
3. **Progressive Complexity**: Simple start, deep features for power users
4. **Social by Default**: Every action can be shared/celebrated
5. **Reward Everything**: Micro-rewards for all positive actions
6. **Inclusive Design**: Accessible to dancers of all levels
7. **Joyful Experience**: Animations, haptics, and delightful moments
8. **Smooth Navigation**: Natural scrolling with clear visual hierarchy

---

## 📝 Implementation Checklist

### ✅ Completed
- [x] Splash screen with branding
- [x] Authentication flow (login/register)
- [x] Responsive dashboard
- [x] Events listing with compact cards
- [x] Responsive design system
- [x] Modal system for details
- [x] Basic state management

### 🚧 In Progress
- [ ] Role selection in onboarding
- [ ] Event details modal
- [ ] Profile completion
- [ ] Rewards visualization

### ❌ To Do
- [ ] Map view with event pins
- [ ] Social feed
- [ ] Dance bond system
- [ ] Content upload
- [ ] Facilitator tools
- [ ] Payment integration
- [ ] Push notifications
- [ ] Referral system

---

## 🎊 The DANZ Promise

> "Every movement matters, every connection counts, every dance rewards."

We're not just building an app – we're creating a movement platform that celebrates human connection through dance while pioneering a new model for community-driven value creation.

**Simple. Social. Sexy. Web2-friendly.**  
**Crypto when you want it, invisible when you don't.**

---

*Last Updated: December 2024*  
*Version: 1.0.0*