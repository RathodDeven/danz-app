#!/bin/bash

echo "🚀 Quick Android SDK Setup for DANZ Mobile"
echo "=========================================="
echo ""
echo "This script will guide you through the Android SDK setup."
echo "You'll need to run some commands with sudo."
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${YELLOW}Step 1: Install Prerequisites${NC}"
echo "Run these commands:"
echo ""
echo -e "${BLUE}sudo apt update"
echo "sudo apt install -y openjdk-17-jdk wget unzip${NC}"
echo ""
read -p "Press Enter after running the above commands..."

echo ""
echo -e "${YELLOW}Step 2: Download Android Command Line Tools${NC}"
echo "Creating Android SDK directory..."

mkdir -p ~/Android/Sdk
cd ~/Android/Sdk

if [ ! -f "commandlinetools.zip" ]; then
    echo "Downloading Android command line tools..."
    wget https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip -O commandlinetools.zip
fi

echo "Extracting tools..."
unzip -q -o commandlinetools.zip
mkdir -p cmdline-tools/latest
mv cmdline-tools/* cmdline-tools/latest/ 2>/dev/null || true
rm -f commandlinetools.zip

echo -e "${GREEN}✓ Command line tools installed${NC}"

echo ""
echo -e "${YELLOW}Step 3: Configure Environment Variables${NC}"

# Create env setup file
cat > ~/android-env.sh << 'EOL'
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

# Add to bashrc if not present
if ! grep -q "android-env.sh" ~/.bashrc; then
    echo "" >> ~/.bashrc
    echo "# Android SDK Setup" >> ~/.bashrc
    echo "[ -f ~/android-env.sh ] && source ~/android-env.sh" >> ~/.bashrc
    echo -e "${GREEN}✓ Environment variables added to ~/.bashrc${NC}"
fi

# Source for current session
source ~/android-env.sh

echo ""
echo -e "${YELLOW}Step 4: Install Android SDK Components${NC}"

# Accept licenses
echo "Accepting licenses..."
yes | $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --licenses 2>/dev/null

echo "Installing essential SDK packages..."
$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager \
    "platform-tools" \
    "platforms;android-34" \
    "build-tools;34.0.0"

echo ""
echo -e "${GREEN}✅ Basic Android SDK Setup Complete!${NC}"
echo ""
echo -e "${YELLOW}To complete setup:${NC}"
echo "1. Run: ${BLUE}source ~/.bashrc${NC}"
echo "2. Verify: ${BLUE}adb --version${NC}"
echo ""
echo -e "${YELLOW}For emulator (optional):${NC}"
echo "Run: ${BLUE}sudo apt install -y qemu-kvm${NC}"
echo "Then: ${BLUE}sudo adduser $USER kvm${NC}"
echo "Install emulator: ${BLUE}sdkmanager 'emulator' 'system-images;android-34;google_apis;x86_64'${NC}"
echo ""
echo -e "${YELLOW}To test DANZ Mobile on Android:${NC}"
echo "• Physical device: ${BLUE}npx expo start${NC} (scan QR with Expo Go)"
echo "• Emulator: ${BLUE}npx expo run:android${NC}"