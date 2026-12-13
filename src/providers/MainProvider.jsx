import { LoadingProvider, NotificationProvider } from "./index.js";

export function MainProvider({ children }) {
  return (
    <LoadingProvider>
      <NotificationProvider>{children}</NotificationProvider>
    </LoadingProvider>
  );
}
