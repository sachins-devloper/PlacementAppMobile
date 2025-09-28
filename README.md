# Placement App Mobile

A React Native mobile application for placement management, converted from the original web application. This app allows students to manage their profiles, academic records, and resumes, while administrators can oversee the entire placement process.

## Features

### Student Features
- **Authentication**: Secure login and registration with OTP verification
- **Profile Management**: Update personal information, contact details, and links
- **Academic Records**: Track semester-wise grades, CGPA, and SGPA
- **Resume Management**: Upload and manage resume links
- **Real-time Updates**: Sync data with the backend server

### Admin Features
- **Admin Dashboard**: Overview of departments and students
- **Student Management**: View, search, and manage student records
- **Department Management**: Organize students by departments and years
- **Representative Management**: Manage department representatives
- **Staff Management**: Admin-only staff management features

## Tech Stack

- **React Native**: 0.81.4
- **TypeScript**: For type safety
- **React Navigation**: For navigation
- **React Native Paper**: For UI components
- **AsyncStorage**: For local data persistence
- **Axios**: For API communication
- **React Context**: For state management

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── LoadingSpinner.tsx
│   ├── Modal.tsx
│   └── ProtectedRoute.tsx
├── contexts/           # React Context providers
│   └── AuthContext.tsx
├── screens/           # Screen components
│   ├── FrontPage.tsx
│   ├── Login.tsx
│   ├── Register.tsx
│   ├── ForgotPassword.tsx
│   ├── Profile.tsx
│   ├── EditProfile.tsx
│   ├── Semester.tsx
│   ├── Resume.tsx
│   └── admin/
│       ├── AdminLogin.tsx
│       ├── Departments.tsx
│       ├── StudentList.tsx
│       ├── StudentDetails.tsx
│       ├── Reps.tsx
│       └── Staff.tsx
├── services/          # API services
│   └── api.ts
├── types/            # TypeScript type definitions
│   └── index.ts
└── utils/            # Utility functions
```

## Installation

1. **Prerequisites**
   - Node.js (>= 18)
   - React Native CLI
   - Android Studio (for Android development)
   - Xcode (for iOS development, macOS only)

2. **Install Dependencies**
   ```bash
   cd PlacementAppMobile
   npm install
   ```

3. **iOS Setup** (macOS only)
   ```bash
   cd ios
   pod install
   cd ..
   ```

4. **Android Setup**
   - Ensure Android Studio is installed
   - Set up Android SDK and emulator
   - Configure environment variables

## Configuration

1. **API Configuration**
   Update the base URL in `src/services/api.ts`:
   ```typescript
   const BASE_URL = 'http://your-server-url:port/api';
   ```

2. **Environment Variables**
   Create a `.env` file in the project root:
   ```
   API_BASE_URL=http://your-server-url:port/api
   ```

## Running the App

### Android
```bash
npx react-native run-android
```

### iOS
```bash
npx react-native run-ios
```

### Development
```bash
npm start
```

## Key Features Implementation

### Authentication Flow
- JWT token-based authentication
- Automatic token refresh
- Secure storage using AsyncStorage
- Role-based access control

### Navigation
- Stack navigation for screen transitions
- Protected routes based on user roles
- Deep linking support

### State Management
- React Context for global state
- Local state for component-specific data
- Persistent storage for user sessions

### API Integration
- Centralized API service
- Request/response interceptors
- Error handling and retry logic
- Offline support considerations

## Mobile-Specific Optimizations

### Performance
- Lazy loading of screens
- Image optimization
- Memory management
- Smooth animations

### User Experience
- Touch-friendly interface
- Responsive design
- Loading states
- Error handling
- Pull-to-refresh functionality

### Platform Considerations
- Platform-specific styling
- Native module integration
- Device-specific features
- Accessibility support

## Backend Integration

The mobile app connects to the same backend API as the web application:

- **Base URL**: Configure in `src/services/api.ts`
- **Authentication**: JWT tokens
- **Endpoints**: Same as web application
- **Data Format**: JSON

## Testing

### Unit Tests
```bash
npm test
```

### Integration Tests
```bash
npm run test:integration
```

### E2E Tests
```bash
npm run test:e2e
```

## Building for Production

### Android
```bash
cd android
./gradlew assembleRelease
```

### iOS
```bash
cd ios
xcodebuild -workspace PlacementAppMobile.xcworkspace -scheme PlacementAppMobile -configuration Release
```

## Deployment

### Android
1. Generate signed APK
2. Upload to Google Play Store
3. Configure app signing

### iOS
1. Archive in Xcode
2. Upload to App Store Connect
3. Submit for review

## Troubleshooting

### Common Issues

1. **Metro bundler issues**
   ```bash
   npx react-native start --reset-cache
   ```

2. **Android build issues**
   ```bash
   cd android
   ./gradlew clean
   cd ..
   npx react-native run-android
   ```

3. **iOS build issues**
   ```bash
   cd ios
   pod install
   cd ..
   npx react-native run-ios
   ```

### Debug Mode
- Enable remote debugging
- Use React Native Debugger
- Check console logs
- Test on physical devices

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the troubleshooting guide

## Changelog

### Version 1.0.0
- Initial React Native conversion
- Complete feature parity with web app
- Mobile-optimized UI/UX
- Cross-platform support

---

**Note**: This mobile app is designed to work with the existing backend API. Ensure the backend server is running and accessible before testing the mobile application.