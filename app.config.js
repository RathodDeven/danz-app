module.exports = {
  expo: {
    name: "DANZ",
    slug: "danz-mobile",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "dark",
    scheme: "danz",
    assetBundlePatterns: ["**/*"],
    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#1a1a2e"
    },
    ios: {
      supportsTablet: false,
      bundleIdentifier: "com.danz.mobile"
    },
    android: {
      package: "com.danz.mobile"
    },
    plugins: []
  }
};