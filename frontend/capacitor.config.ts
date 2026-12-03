import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.daka.health',
  appName: '达卡健康',
  webDir: 'dist',
  server: {
    androidScheme: 'http',
    cleartext: true,
  },
  ios: {
    contentInset: 'automatic',
  },
};

export default config;
