import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.airpulse.monitor',
  appName: 'AirPulse Monitor',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#080c10',
      androidSplashResourceName: 'splash',
      showSpinner: false,
    },
  },
};

export default config;
