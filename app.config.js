module.exports = {
  expo: {
    name: "DANZ",
    slug: "flowbond-app",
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
      bundleIdentifier: "now.danz",
      buildNumber: "1"
    },
    android: {
      package: "now.danz",
      versionCode: 1
    },
    plugins: [],
    extra: {
      eas: {
        projectId: "57c0233b-83f9-49c2-80ee-3013384b7b47"
      }
    },
    owner: "kohx"
  }
};