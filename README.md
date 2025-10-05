# 💰 Expense Tracker

A modern, feature-rich expense tracking mobile app built with React Native and TypeScript. Track your spending, manage budgets, and gain insights into your financial habits.

## ✨ Features

### 🏠 **Core Functionality**
- **Expense Management**: Add, edit, and delete expenses with detailed categorization
- **Category Management**: Create and customize expense categories with icons and colors
- **Budget Tracking**: Set monthly and weekly budgets with progress monitoring
- **Multi-User Support**: Switch between multiple user accounts
- **Data Export**: Export your data in PDF or CSV format

### 📊 **Analytics & Insights**
- **Visual Charts**: Interactive charts showing spending patterns
- **Statistics Dashboard**: Comprehensive spending analytics
- **Filtering & Search**: Advanced filtering by date, category, amount, and more
- **Trend Analysis**: Track spending trends over time

### 🔐 **Security & Privacy**
- **PIN Protection**: Secure your app with a PIN lock
- **Local Storage**: All data stored locally on your device
- **Google Sign-In**: Optional Google authentication
- **Biometric Support**: Fingerprint/Face ID authentication

### 🎨 **User Experience**
- **Dark/Light Theme**: Beautiful themes with system preference support
- **Intuitive UI**: Clean, modern interface following Material Design principles
- **Accessibility**: Full accessibility support for screen readers
- **Offline First**: Works completely offline
- **Real-time Updates**: Instant data synchronization

### 🔔 **Smart Features**
- **Reminders**: Set up expense tracking reminders
- **Notifications**: Get notified about budget limits and important updates
- **Demo Data**: Load realistic test data for demonstration purposes
- **Data Management**: Clear all data or export for backup

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- React Native CLI
- iOS Simulator (for iOS development)
- Android Studio (for Android development)
- Expo CLI (optional, for Expo workflow)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd expense-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **iOS Setup** (macOS only)
   ```bash
   cd ios && pod install && cd ..
   ```

4. **Run the app**
   ```bash
   # iOS
   npx react-native run-ios
   
   # Android
   npx react-native run-android
   ```

### First Time Setup

1. **Launch the app** and complete the onboarding process
2. **Create an account** or sign in with Google
3. **Set up your PIN** for security (optional)
4. **Add some categories** or load demo data from Settings
5. **Start tracking** your expenses!

## 📱 Screenshots

*Screenshots would go here showing the main features*

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── DemoDataManager.tsx
│   ├── SkeletonLoader.tsx
│   ├── Toast.tsx
│   └── VirtualizedExpenseList.tsx
├── config/             # Configuration files
│   └── firebase.ts
├── constants.ts        # App constants and configuration
├── contexts/           # React contexts
│   └── ToastContext.tsx
├── navigation.tsx      # Navigation configuration
├── screens/           # Screen components
│   ├── auth/          # Authentication screens
│   ├── modals/        # Modal screens
│   ├── tabs/          # Tab navigation screens
│   └── ...
├── store.ts           # Zustand state management
├── styles/            # Global styles and themes
│   └── globalStyles.ts
├── types.ts           # TypeScript type definitions
└── utils/             # Utility functions
    ├── errorHandler.ts
    └── formatters.ts
```

## 🛠️ Tech Stack

- **Framework**: React Native
- **Language**: TypeScript
- **State Management**: Zustand
- **Navigation**: React Navigation v6
- **Storage**: AsyncStorage
- **Charts**: React Native Chart Kit
- **Icons**: Lucide React Native
- **Date Handling**: date-fns
- **Authentication**: Firebase Auth (optional)
- **Notifications**: Expo Notifications

## 📊 Data Management

### Storage
- **Local Storage**: All data is stored locally using AsyncStorage
- **Multi-User**: Each user has separate data storage
- **Backup**: Export functionality for data backup
- **Migration**: Automatic data migration for app updates

### Data Structure
```typescript
interface UserData {
  userId: string;
  expenses: Expense[];
  categories: Category[];
  settings: Settings;
  budgets: Budget[];
  lastUpdated: string;
}
```

## 🎨 Theming

The app supports both light and dark themes with system preference detection:

- **Light Theme**: Clean, bright interface
- **Dark Theme**: Easy on the eyes for low-light usage
- **System Theme**: Automatically follows device theme
- **Custom Colors**: Consistent color palette throughout

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
# Firebase Configuration (optional)
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_domain
FIREBASE_PROJECT_ID=your_project_id

# App Configuration
APP_VERSION=1.0.0
DEFAULT_CURRENCY=NGN
```

### Firebase Setup (Optional)
1. Create a Firebase project
2. Enable Authentication
3. Add your `google-services.json` (Android) and `GoogleService-Info.plist` (iOS)
4. Configure Google Sign-In

## 📈 Performance

- **Optimized Lists**: Virtualized lists for large datasets
- **Lazy Loading**: Components load only when needed
- **Memory Management**: Efficient state management
- **Smooth Animations**: 60fps animations throughout

## 🧪 Testing

### Demo Data
Load realistic test data for development and testing:

1. Go to **Settings** → **Demo Data**
2. Tap **Load Demo Data** to add sample expenses
3. Tap **Clear All Data** to remove test data

### Test Data Includes
- 100-150 realistic expenses
- 9 expense categories
- 2-3 sample budgets
- 3 months of data
- Nigerian Naira amounts

## 🚀 Deployment

### iOS
1. Configure signing in Xcode
2. Build for release
3. Upload to App Store Connect

### Android
1. Generate signed APK/AAB
2. Upload to Google Play Console

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Issues**: Report bugs and request features on GitHub
- **Documentation**: Check the code comments and type definitions
- **Community**: Join our Discord server for help and discussions

## 🗺️ Roadmap

### Upcoming Features
- [ ] Cloud sync across devices
- [ ] Receipt scanning with OCR
- [ ] Investment tracking
- [ ] Bill reminders
- [ ] Family/shared budgets
- [ ] Advanced reporting
- [ ] Widget support
- [ ] Apple Watch app

### Recent Updates
- ✅ Multi-user account support
- ✅ Enhanced demo data system
- ✅ Improved user interface
- ✅ Better error handling
- ✅ Performance optimizations

## 🙏 Acknowledgments

- **React Native** team for the amazing framework
- **Zustand** for simple state management
- **Lucide** for beautiful icons
- **date-fns** for date utilities
- **Expo** for development tools

---

**Made with ❤️ for better financial management**

*Track smarter, spend wiser!*
