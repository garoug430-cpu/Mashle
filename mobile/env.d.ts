declare global {
  namespace NodeJS {
    interface ProcessEnv {
      EXPO_PUBLIC_API_URL?: string;
      EXPO_PUBLIC_APP_NAME?: string;
      APP_VARIANT?: 'development' | 'preview' | 'production';
    }
  }
}
export {};
