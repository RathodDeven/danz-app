# DANZ Mobile & Web App Linking Strategy

## Overview
This document outlines how to link and synchronize development between the DANZ mobile app (React Native) and web app (React) to maintain consistency and share resources effectively.

## 1. Shared Assets Strategy

### Current Asset Structure
```
danz-mobile/
├── assets/
│   ├── images/
│   │   ├── danz-logo.png
│   │   ├── danz-logo-white.png
│   │   └── danz-icon.png
│   └── videos/
│       └── DancingDanz.mp4
│
danz-web/
└── public/
    ├── danz-logo.png (copied)
    └── DancingDanz.mp4 (copied)
```

### Recommended Shared Assets Approach
Create a symbolic link or shared assets folder:

```bash
# Option 1: Symbolic Links (Unix/Mac/Linux)
cd danz-web/danz-web/danz-web/public
ln -s ../../../../assets/images ./mobile-assets-images
ln -s ../../../../assets/videos ./mobile-assets-videos

# Option 2: Build Script to Copy Assets
# Add to package.json scripts:
"sync-assets": "cp -r ../../../assets/images/* ./public/ && cp -r ../../../assets/videos/* ./public/"
```

## 2. Shared Business Logic

### Create Shared Utilities Library
```
danz-shared/
├── utils/
│   ├── calculations.ts    # XP, calories, scoring logic
│   ├── constants.ts       # Shared constants (colors, configs)
│   ├── types.ts          # TypeScript interfaces
│   └── api.ts            # API client configuration
```

### Implementation Example
```typescript
// danz-shared/utils/constants.ts
export const COLORS = {
  primary: '#FF6EC7',
  secondary: '#B967FF',
  background: '#0A0A0F',
  cardBg: 'rgba(255, 255, 255, 0.05)'
};

export const SCORING = {
  XP_PER_SECOND: 2,
  CALORIES_PER_SECOND: 0.1,
  SESSION_GOAL_SECONDS: 180
};
```

Then import in both apps:
```typescript
// Mobile: src/constants/index.ts
export * from '../../../danz-shared/utils/constants';

// Web: src/constants/index.ts
export * from '../../../../danz-shared/utils/constants';
```

## 3. Synchronized Styling

### Design Tokens Approach
Create a shared design system:

```typescript
// danz-shared/design/tokens.ts
export const tokens = {
  colors: {
    primary: '#FF6EC7',
    secondary: '#B967FF',
    // ... all colors
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32
  },
  typography: {
    h1: { size: 32, weight: 'bold' },
    h2: { size: 24, weight: 'bold' },
    body: { size: 16, weight: 'normal' }
  }
};
```

### Style Conversion Utilities
For mobile (React Native):
```typescript
// Mobile: src/utils/responsive.ts
import { tokens } from '../../../danz-shared/design/tokens';

export const styles = {
  h1: {
    fontSize: fs(tokens.typography.h1.size),
    fontWeight: tokens.typography.h1.weight
  }
};
```

For web (React):
```css
/* Web: src/styles/tokens.css */
:root {
  --primary: #FF6EC7;
  --secondary: #B967FF;
  /* Generated from tokens */
}
```

## 4. API & Backend Integration

### Shared Supabase Client
```typescript
// danz-shared/api/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Shared API methods
export const danzAPI = {
  async getUserProfile(userId: string) {
    return supabase.from('profiles').select('*').eq('id', userId);
  },
  
  async saveDanceSession(session: DanceSession) {
    return supabase.from('dance_sessions').insert(session);
  },
  
  // ... other shared methods
};
```

## 5. Component Architecture Alignment

### Shared Component Interfaces
```typescript
// danz-shared/types/components.ts
export interface DashboardProps {
  user: User;
  stats: UserStats;
  onStartDance: () => void;
}

export interface FeedPost {
  id: string;
  author: User;
  content: string;
  likes: number;
  comments: Comment[];
  timestamp: Date;
}
```

### Platform-Specific Implementations
Mobile:
```typescript
// Mobile: src/screens/DashboardScreen.tsx
import { DashboardProps } from '../../../danz-shared/types/components';
import { View, Text } from 'react-native';

export const DashboardScreen: React.FC<DashboardProps> = (props) => {
  return <View>{/* React Native implementation */}</View>;
};
```

Web:
```typescript
// Web: src/components/Dashboard.tsx
import { DashboardProps } from '../../../../danz-shared/types/components';

export const Dashboard: React.FC<DashboardProps> = (props) => {
  return <div>{/* React implementation */}</div>;
};
```

## 6. Development Workflow

### Synchronized Development Process
1. **Feature Planning**: Define features in shared specs
2. **Design Tokens**: Update shared design tokens first
3. **Business Logic**: Implement in shared library
4. **Platform Implementation**: Build UI for each platform
5. **Testing**: Test on both platforms simultaneously

### Git Workflow
```bash
# Recommended branch structure
main
├── feature/shared-login-logic
├── feature/mobile-login-ui
└── feature/web-login-ui
```

### Build Scripts
Add to root package.json:
```json
{
  "scripts": {
    "dev:mobile": "cd danz-mobile && npm start",
    "dev:web": "cd danz-web/danz-web/danz-web && npm run dev",
    "dev:all": "concurrently \"npm run dev:mobile\" \"npm run dev:web\"",
    "sync": "npm run sync:assets && npm run sync:types",
    "sync:assets": "./scripts/sync-assets.sh",
    "sync:types": "tsc --build danz-shared/tsconfig.json"
  }
}
```

## 7. State Management Synchronization

### Shared State Logic
```typescript
// danz-shared/state/userSlice.ts
export const userSlice = {
  initialState: {
    profile: null,
    stats: null,
    isAuthenticated: false
  },
  reducers: {
    setProfile: (state, action) => {
      state.profile = action.payload;
    },
    updateStats: (state, action) => {
      state.stats = { ...state.stats, ...action.payload };
    }
  }
};
```

### Platform-Specific Stores
Mobile (using Context API):
```typescript
// Mobile: src/store/AppContext.tsx
import { userSlice } from '../../../danz-shared/state/userSlice';
```

Web (using Context or Redux):
```typescript
// Web: src/store/index.ts
import { userSlice } from '../../../../danz-shared/state/userSlice';
```

## 8. Testing Strategy

### Shared Test Utilities
```typescript
// danz-shared/tests/mockData.ts
export const mockUser = {
  id: '123',
  username: 'testuser',
  xp: 1000
};

export const mockDanceSession = {
  duration: 180,
  xpEarned: 360,
  caloriesBurned: 18
};
```

### Platform Tests
```typescript
// Mobile: __tests__/Dashboard.test.tsx
import { mockUser } from '../../../danz-shared/tests/mockData';

// Web: src/components/__tests__/Dashboard.test.tsx
import { mockUser } from '../../../../../danz-shared/tests/mockData';
```

## 9. Deployment Synchronization

### Environment Variables
Create shared environment configuration:
```bash
# .env.shared
SUPABASE_URL=your-url
SUPABASE_ANON_KEY=your-key
API_BASE_URL=your-api
```

### CI/CD Pipeline
```yaml
# .github/workflows/deploy.yml
name: Deploy All Platforms
on:
  push:
    branches: [main]

jobs:
  deploy-web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build Web
        run: cd danz-web/danz-web/danz-web && npm run build
      - name: Deploy to Vercel
        # ... deployment steps

  build-mobile:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build iOS
        run: cd danz-mobile && eas build --platform ios
      - name: Build Android
        run: cd danz-mobile && eas build --platform android
```

## 10. Quick Start Commands

```bash
# Install dependencies for both apps
npm run install:all

# Start development servers
npm run dev:all

# Sync shared resources
npm run sync

# Run tests for both platforms
npm run test:all

# Build for production
npm run build:all
```

## Benefits of This Approach

1. **Code Reusability**: Share 30-40% of code between platforms
2. **Consistency**: Ensure UI/UX consistency across platforms
3. **Maintenance**: Update business logic in one place
4. **Development Speed**: Faster feature development
5. **Testing**: Shared test data and utilities
6. **Team Collaboration**: Clear separation of concerns

## Next Steps

1. Create the `danz-shared` directory structure
2. Move common utilities to shared library
3. Set up symbolic links or copy scripts for assets
4. Implement shared API client
5. Create design token system
6. Set up concurrent development scripts
7. Configure CI/CD for both platforms