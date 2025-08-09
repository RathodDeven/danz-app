# Android SDK Setup for DANZ Mobile

## Quick Setup Guide

### Option 1: Automated Setup (Recommended)
Run the provided setup script:
```bash
./setup-android.sh
source ~/.bashrc
```

### Option 2: Manual Installation

#### 1. Install Java JDK
```bash
sudo apt update
sudo apt install -y openjdk-17-jdk
```

#### 2. Download Android Command Line Tools
```bash
mkdir -p ~/Android/Sdk
cd ~/Android/Sdk
wget https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
unzip commandlinetools-linux-*.zip
mkdir -p cmdline-tools/latest
mv cmdline-tools/* cmdline-tools/latest/
```

#### 3. Set Environment Variables
Add to `~/.bashrc`:
```bash
export ANDROID_HOME=$HOME/Android/Sdk
export ANDROID_SDK_ROOT=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/emulator
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
```

Then reload:
```bash
source ~/.bashrc
```

#### 4. Install SDK Packages
```bash
# Accept licenses
yes | sdkmanager --licenses

# Install required packages
sdkmanager \
    "platform-tools" \
    "platforms;android-34" \
    "build-tools;34.0.0" \
    "emulator" \
    "system-images;android-34;google_apis;x86_64"
```

#### 5. Install System Dependencies
```bash
sudo apt install -y qemu-kvm libvirt-daemon-system libvirt-clients bridge-utils
sudo adduser $USER kvm
```

## Creating an Android Virtual Device (AVD)

### Create AVD
```bash
avdmanager create avd \
    -n DANZ_Pixel_7 \
    -k "system-images;android-34;google_apis;x86_64" \
    -d "pixel_7"
```

### Start Emulator
```bash
emulator -avd DANZ_Pixel_7
```

## Testing with DANZ Mobile

### Option 1: Run on Emulator
```bash
# Start Android emulator first
emulator -avd DANZ_Pixel_7 &

# In the DANZ mobile directory
npx expo run:android
```

### Option 2: Run on Physical Device
1. Enable Developer Mode on your Android device
2. Enable USB Debugging
3. Connect device via USB
4. Run:
```bash
adb devices  # Should show your device
npx expo run:android --device
```

### Option 3: Use Expo Go (Simplest)
```bash
npx expo start
# Scan QR code with Expo Go app on Android
```

## Verification Commands

Check installations:
```bash
java -version           # Should show OpenJDK 17
adb --version          # Should show Android Debug Bridge version
emulator -version      # Should show emulator version
sdkmanager --list      # Should list installed packages
```

## Troubleshooting

### Issue: KVM Permission Denied
```bash
sudo adduser $USER kvm
# Logout and login again
```

### Issue: Emulator Won't Start
```bash
# Check KVM support
kvm-ok

# Use software rendering
emulator -avd DANZ_Pixel_7 -gpu swiftshader_indirect
```

### Issue: ADB Not Found
```bash
# Ensure platform-tools is installed
sdkmanager "platform-tools"
# Add to PATH in ~/.bashrc
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

### Issue: Build Tools Not Found
```bash
sdkmanager "build-tools;34.0.0"
```

## Expo-Specific Configuration

### Local Properties (if needed)
Create `android/local.properties`:
```
sdk.dir=/home/$USER/Android/Sdk
```

### For Development Builds
```bash
# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas build:configure

# Build for Android
eas build --platform android --profile development
```

## Recommended VS Code Extensions
- Android iOS Emulator
- React Native Tools
- Expo Tools

## Performance Tips
1. Allocate at least 4GB RAM to emulator
2. Enable hardware acceleration (KVM)
3. Use x86_64 system images
4. Close unnecessary applications

## Next Steps
1. Run `./setup-android.sh` to install everything
2. Source your bashrc: `source ~/.bashrc`
3. Create an AVD: `avdmanager create avd -n DANZ_Pixel_7 -k "system-images;android-34;google_apis;x86_64"`
4. Start developing: `npx expo start --android`