#!/bin/bash

echo "🤖 Android SDK Setup for DANZ Mobile"
echo "===================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if running on Ubuntu/Debian
if ! command -v apt &> /dev/null; then
    echo -e "${RED}This script is designed for Ubuntu/Debian systems${NC}"
    exit 1
fi

echo -e "${YELLOW}Step 1: Installing Java Development Kit (JDK)${NC}"
echo "Installing OpenJDK 17..."
sudo apt update
sudo apt install -y openjdk-17-jdk openjdk-17-jre

echo ""
echo -e "${YELLOW}Step 2: Installing Android Command Line Tools${NC}"
echo "Creating Android SDK directory..."

# Create directory for Android SDK
mkdir -p ~/Android/Sdk
cd ~/Android/Sdk

# Download Android command line tools
echo "Downloading Android command line tools..."
wget https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip -O commandlinetools.zip

echo "Extracting tools..."
unzip -q commandlinetools.zip
rm commandlinetools.zip

# Move to correct directory structure
mkdir -p cmdline-tools/latest
mv cmdline-tools/* cmdline-tools/latest/ 2>/dev/null || true

echo ""
echo -e "${YELLOW}Step 3: Setting up environment variables${NC}"

# Add to bashrc if not already present
if ! grep -q "ANDROID_HOME" ~/.bashrc; then
    cat >> ~/.bashrc << 'EOL'

# Android SDK environment variables
export ANDROID_HOME=$HOME/Android/Sdk
export ANDROID_SDK_ROOT=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools/bin

# Java environment
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
export PATH=$PATH:$JAVA_HOME/bin
EOL
    echo "Environment variables added to ~/.bashrc"
else
    echo "Environment variables already configured"
fi

# Source the bashrc
source ~/.bashrc

echo ""
echo -e "${YELLOW}Step 4: Installing Android SDK packages${NC}"

# Set up SDK
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin

# Accept licenses
echo "Accepting Android SDK licenses..."
yes | $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --licenses

echo "Installing required SDK packages..."
$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager \
    "platform-tools" \
    "platforms;android-34" \
    "platforms;android-33" \
    "build-tools;34.0.0" \
    "build-tools;33.0.0" \
    "system-images;android-34;google_apis;x86_64" \
    "emulator" \
    "extras;google;google_play_services" \
    "extras;android;m2repository"

echo ""
echo -e "${YELLOW}Step 5: Installing additional dependencies${NC}"
sudo apt install -y \
    libc6:i386 \
    libncurses5:i386 \
    libstdc++6:i386 \
    lib32z1 \
    libbz2-1.0:i386 \
    qemu-kvm \
    libvirt-daemon-system \
    libvirt-clients \
    bridge-utils \
    cpu-checker

# Add user to kvm group for emulator acceleration
sudo adduser $USER kvm

echo ""
echo -e "${GREEN}✅ Android SDK Setup Complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Run: source ~/.bashrc"
echo "2. Verify installation: adb --version"
echo "3. Create AVD: avdmanager create avd -n danz_device -k 'system-images;android-34;google_apis;x86_64'"
echo "4. Start emulator: emulator -avd danz_device"
echo ""
echo "For Expo development:"
echo "- Run: npx expo run:android"
echo "- Or use: npx expo start --android"
echo ""
echo -e "${YELLOW}Note: You may need to logout and login for group changes to take effect${NC}"