# DANZ Referral System Implementation

This document outlines the complete referral system implementation for the DANZ mobile app.

## Overview

The referral system allows users to invite friends and earn rewards when they join DANZ. Both the referrer and referee receive $DANZ tokens as incentives.

## Features Implemented

### 1. Profile Screen Enhancement ✅
- **Location**: `src/screens/ProfileScreen.tsx`
- **Features**:
  - Displays user's unique referral code prominently
  - Shows "Invite Friends" section with reward preview
  - Quick access to referral tracking screen
  - Auto-loads referral code on profile view

### 2. Share Functionality ✅  
- **Location**: `src/components/ShareReferral.tsx`
- **Features**:
  - Native share integration for iOS/Android/Web
  - Multiple share methods (SMS, WhatsApp, Email, System share)
  - Copy-to-clipboard functionality with haptic feedback
  - Customizable share messages with download links
  - Deep link integration (`danz://referral/CODE`)

### 3. Signup Flow Enhancement ✅
- **Location**: `src/screens/AuthScreen.tsx`
- **Features**:
  - Referral code input field during registration
  - Real-time referral code validation with visual feedback
  - Deep link auto-population of referral codes
  - Automatic reward distribution upon successful signup
  - Visual indicators for valid/invalid codes

### 4. Referral Tracking Screen ✅
- **Location**: `src/screens/ReferralTrackingScreen.tsx`
- **Features**:
  - Complete referral performance dashboard
  - Tab-based navigation (Overview, Friends, History)
  - Referral statistics (total, successful, pending, rewards earned)
  - List of referred users with status and rewards
  - How-it-works explanation section
  - Pull-to-refresh functionality

### 5. Deep Linking Setup ✅
- **Location**: `app.json` and `src/navigation/AppNavigator.tsx`
- **Features**:
  - URL schemes: `danz://`, `https://danz.now`, `https://app.danz.now`
  - Auto-fill referral code when app opened via link
  - Support for multiple link formats
  - Navigation configuration for referral routes

### 6. Backend Integration ✅
- **Locations**: 
  - `src/services/referralService.ts` - Main referral logic
  - `src/services/supabase.ts` - Database integration
  - `src/scripts/referral_tables.sql` - Database schema
- **Features**:
  - Complete referral code management (create, validate, redeem)
  - Automatic reward distribution
  - Referral statistics calculation
  - User referral history tracking
  - Database security with Row Level Security (RLS)

## Technical Implementation

### Database Schema

```sql
-- Referral codes table
referral_codes (
  id, user_id, code, max_uses, current_uses,
  reward_amount, referrer_reward_amount, expires_at,
  is_active, created_at, updated_at
)

-- Referral redemptions table  
referral_redemptions (
  id, referral_code_id, referrer_id, referee_id,
  referral_code, reward_amount, referrer_reward_amount,
  status, completed_at, created_at
)
```

### Key Components

1. **ReferralService**: Core business logic for referral operations
2. **ShareReferral**: Reusable sharing component with multiple methods
3. **ReferralTrackingScreen**: Complete dashboard for referral management
4. **Enhanced AuthScreen**: Seamless referral code integration in signup

### Deep Linking Configuration

```json
{
  "linking": {
    "prefixes": ["danz://", "https://danz.now", "https://app.danz.now"],
    "config": {
      "screens": {
        "Auth": {
          "path": "/signup",
          "parse": { "ref": (ref: string) => ref }
        },
        "ReferralTracking": "/referral/:code?"
      }
    }
  }
}
```

### Reward Structure

- **Referee (New User)**: $50 DANZ + $100 welcome bonus = $150 total
- **Referrer (Existing User)**: $25 DANZ per successful referral
- **Welcome Bonus**: $100 base for all new users

## Setup Instructions

### 1. Database Setup
```bash
# Run the SQL schema
psql -d your_database < src/scripts/referral_tables.sql
```

### 2. Environment Configuration
```bash
# Required environment variables
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Dependencies Installation
```bash
npm install expo-sharing expo-linking expo-clipboard --legacy-peer-deps
```

### 4. EAS Build Configuration
The app.json is already configured for deep linking. For production builds:

```bash
# Build for iOS
eas build --platform ios --profile production

# Build for Android  
eas build --platform android --profile production
```

## Usage Examples

### Basic Sharing
```tsx
import { ShareReferral } from '../components/ShareReferral';

<ShareReferral
  referralCode="DANZ1234"
  onShare={() => console.log('Shared!')}
  customMessage="Join me on DANZ!"
/>
```

### Referral Code Validation
```tsx
import { ReferralService } from '../services/referralService';

const validation = await ReferralService.validateReferralCode('DANZ1234');
if (validation.valid) {
  // Proceed with referral
}
```

### Deep Link Handling
```tsx
import { ReferralService } from '../services/referralService';

const code = ReferralService.extractReferralCodeFromUrl(url);
// Auto-populate referral code
```

## Testing Checklist

### Referral Code Generation
- [ ] New users automatically get unique referral codes
- [ ] Codes are 8 characters (DANZ + 4 random)
- [ ] Codes are case-insensitive but stored uppercase

### Sharing Functionality
- [ ] Native share works on iOS/Android
- [ ] Copy to clipboard works with haptic feedback
- [ ] WhatsApp/SMS/Email deep links work
- [ ] Share message includes proper download link

### Signup Flow
- [ ] Referral code input validates in real-time
- [ ] Valid codes show green checkmark
- [ ] Invalid codes show red X with error
- [ ] Deep links auto-populate codes
- [ ] Rewards distribute correctly on signup

### Tracking Dashboard
- [ ] Statistics display correctly
- [ ] Referred users list shows properly
- [ ] History tab shows all redemptions
- [ ] Pull-to-refresh works
- [ ] Navigation between tabs smooth

### Deep Linking
- [ ] `danz://referral/CODE` opens signup with code
- [ ] `https://danz.now/signup?ref=CODE` works
- [ ] App handles multiple URL formats
- [ ] Invalid URLs don't crash app

## Security Considerations

- Row Level Security (RLS) enabled on all tables
- Users can only view their own referral data
- Referral code validation prevents self-referral
- Transaction amounts are server-controlled
- Rate limiting on referral code generation

## Performance Optimizations

- Debounced referral code validation (500ms)
- Cached referral statistics
- Optimized database queries with indexes
- Lazy loading of referral user list
- Efficient deep link parsing

## Future Enhancements

1. **Analytics Dashboard**: Track referral conversion rates
2. **Tiered Rewards**: Different rewards based on user level
3. **Social Features**: Share achievements and milestones
4. **Gamification**: Referral leaderboards and badges
5. **Email Integration**: Automated referral email campaigns

## Troubleshooting

### Common Issues

1. **Referral code not working**: Check database connection and validation logic
2. **Deep links not opening**: Verify URL scheme configuration in app.json
3. **Share not working**: Ensure permissions for contact/share access
4. **Rewards not distributing**: Check wallet update functions and database triggers

### Debug Mode
Enable debug logs in ReferralService for detailed error tracking.

## Support

For issues or questions about the referral system implementation, check:
1. Console logs for detailed error messages
2. Database connection and permissions
3. Environment variable configuration
4. Deep link URL format validation

---

## Summary

The referral system is now fully integrated into the DANZ mobile app with:
- ✅ Complete UI/UX implementation
- ✅ Backend service integration  
- ✅ Database schema and security
- ✅ Deep linking and sharing
- ✅ Production-ready configuration

The system is ready for EAS build deployment and production use.