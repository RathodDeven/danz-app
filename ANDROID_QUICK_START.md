# Android SDK Quick Start for DANZ Mobile

## Current Status
✅ Android SDK command line tools downloaded to `~/Android/Sdk`
⚠️ Java JDK needs to be installed

## Required Installation Steps

### 1. Install Java (Required)
Open a terminal and run:
```bash
sudo apt update
sudo apt install -y openjdk-17-jdk
```

### 2. Install System Dependencies (Required for Emulator)
```bash
sudo apt install -y qemu-kvm libvirt-daemon-system
sudo adduser $USER kvm
```
*Note: You'll need to logout/login after adding to kvm group*

### 3. Set Up Environment
The Android SDK is already downloaded. To activate it:
```bash
cd /home/koh/Documents/DANZ/danz-ios/danz-mobile
source android-env.sh
```

Or add to your `.bashrc`:
```bash
echo "source /home/koh/Documents/DANZ/danz-ios/danz-mobile/android-env.sh" >> ~/.bashrc
source ~/.bashrc
```

### 4. Install Android SDK Packages
After installing Java, run:
```bash
cd /home/koh/Documents/DANZ/danz-ios/danz-mobile
source android-env.sh

# Accept licenses
yes | sdkmanager --licenses

# Install essential packages
sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0"
```

### 5. For Emulator (Optional)
```bash
# Install emulator and system image
sdkmanager "emulator" "system-images;android-34;google_apis;x86_64"

# Create AVD
avdmanager create avd -n DANZ_Device -k "system-images;android-34;google_apis;x86_64"

# Start emulator
emulator -avd DANZ_Device
```

## Testing DANZ Mobile

### Option 1: Expo Go (Simplest - No Android SDK needed!)
```bash
npx expo start
# Scan QR code with Expo Go app on your Android phone
```

### Option 2: Physical Device (USB)
1. Enable Developer Mode on Android
2. Enable USB Debugging
3. Connect via USB
4. Run:
```bash
adb devices  # Should show your device
npx expo run:android --device
```

### Option 3: Emulator
```bash
# Start emulator first
emulator -avd DANZ_Device &

# Then run
npx expo run:android
```

## Quick Test (Without Full Setup)
If you just want to test on your phone without installing Android SDK:
```bash
cd /home/koh/Documents/DANZ/danz-ios/danz-mobile
npx expo start
```
Then use Expo Go app on your Android phone to scan the QR code.

## Verification Commands
After setup, verify with:
```bash
java -version          # Should show OpenJDK 17
adb --version         # Should show Android Debug Bridge
sdkmanager --list     # Should list packages
```

## Common Issues

### "JAVA_HOME is invalid"
Install Java first:
```bash
sudo apt install openjdk-17-jdk
```

### "command not found: adb"
```bash
source ~/Documents/DANZ/danz-ios/danz-mobile/android-env.sh
```

### "KVM permission denied"
```bash
sudo adduser $USER kvm
# Then logout and login again
```

## Summary
1. **Minimal Setup** (for Expo Go): No Android SDK needed, just use `npx expo start`
2. **Full Setup**: Install Java → Source android-env.sh → Install SDK packages
3. **Emulator**: Requires full setup + KVM + system image

The Android command line tools are already downloaded to `~/Android/Sdk`, you just need to install Java to use them!