/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_HEALTH_PATH?: string;
  readonly VITE_WEBAPP_URL?: string;
  readonly VITE_PARTNERS_URL?: string;
  readonly VITE_DRIVER_URL?: string;
  readonly VITE_GOOGLE_CLIENT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
