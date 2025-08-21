#!/bin/bash
# Android SDK environment setup for DANZ Mobile

export ANDROID_HOME=$HOME/Android/Sdk
export ANDROID_SDK_ROOT=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools/bin

# Java paths (adjust if needed)
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
export PATH=$PATH:$JAVA_HOME/bin

# ASCII Art for koH Labs
echo ""
echo "╔═══════════════════════════════════════════════════════════════════╗"
echo "║                                                                   ║"
echo "║  ██╗  ██╗ ██████╗ ██╗  ██╗    ██╗      █████╗ ██████╗ ███████╗  ║"
echo "║  ██║ ██╔╝██╔═══██╗██║  ██║    ██║     ██╔══██╗██╔══██╗██╔════╝  ║"
echo "║  █████╔╝ ██║   ██║███████║    ██║     ███████║██████╔╝███████╗  ║"
echo "║  ██╔═██╗ ██║   ██║██╔══██║    ██║     ██╔══██║██╔══██╗╚════██║  ║"
echo "║  ██║  ██╗╚██████╔╝██║  ██║    ███████╗██║  ██║██████╔╝███████║  ║"
echo "║  ╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═╝    ╚══════╝╚═╝  ╚═╝╚═════╝ ╚══════╝  ║"
echo "║                                                                   ║"
echo "║                     Welcome to the Lab! 🧪                       ║"
echo "║                                                                   ║"
echo "╚═══════════════════════════════════════════════════════════════════╝"
echo ""

# Card flip animation function with escape
card_flip_animation() {
    # Fun initialization messages for koH Labs
    local messages=(
        "🚀 Android SDK initialized"
        "📱 iOS frameworks ready"
        "🌐 Web services online"
        "🤖 AI agents conscious"
        "⛓️ Blockchain connected"
        "💎 Trading bots armed"
        "🎮 DANZ engine grooving"
        "🧬 Healing Temple active"
        "⚡ SuperClaude enhanced"
        "🎨 FlowBond rendering"
        "🔮 Serena thinking"
    )
    
    # Trap Ctrl+C to skip animation
    trap 'echo -e "\n  ⚡ Quick boot activated! Welcome to koH Labs!"; echo ""; return' INT
    
    echo ""
    echo "  ┌────────────────────────────────────────────────┐"
    echo "  │  Booting koH Labs...  (Press Ctrl+C to skip)  │"
    echo "  └────────────────────────────────────────────────┘"
    echo ""
    
    # Display each message with a fade effect
    for message in "${messages[@]}"; do
        # Check if we should continue
        if ! sleep 0.001 2>/dev/null; then
            break
        fi
        
        # Clear line and show message with fade-in effect
        echo -ne "\r  \033[2m${message}\033[0m"  # Dim text
        sleep 0.1
        echo -ne "\r  \033[0m${message}\033[0m"  # Normal text
        sleep 0.4
        echo -ne "\r  \033[2m${message}\033[0m"  # Dim again (fade out)
        sleep 0.1
        echo -ne "\r\033[K"  # Clear line
    done
    
    # Reset trap
    trap - INT
    
    # Final message with a nice reveal
    echo -ne "\r  "
    for word in "✨" "koH" "Labs" "initialized" "|" "Building" "the" "future,"; do
        echo -n "$word "
        sleep 0.08
    done
    echo "one project at a time!"
    echo ""
}

# Alternative: Simple progress bar style (if you press 's' during boot)
simple_boot() {
    echo ""
    echo -n "  Initializing koH Labs ["
    local progress="████████████████████████████████"
    for (( i=0; i<${#progress}; i++ )); do
        echo -n "${progress:$i:1}"
        sleep 0.02
    done
    echo "] Done!"
    echo "  ✨ Welcome to the Lab!"
    echo ""
}

# Check if user wants to skip animation with environment variable
if [ "$KOH_SKIP_ANIMATION" = "1" ]; then
    echo ""
    echo "  ✨ koH Labs ready | Fast boot mode"
    echo ""
else
    # Run the card flip animation
    card_flip_animation
fi