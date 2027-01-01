import { createContext, useContext, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, Text } from 'react-native';

function nativeAnnouncement(message: string) {
  if (Platform.OS !== 'web') AccessibilityInfo.announceForAccessibility(message);
}
const Announce = createContext(nativeAnnouncement);
export const useAnnounce = () => useContext(Announce);

// Keep one live region mounted across route changes, including card removal.
export function Announcements({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('');
  return (
    <Announce.Provider value={Platform.OS === 'web' ? setMessage : nativeAnnouncement}>
      {children}
      {Platform.OS === 'web' && (
        <Text
          aria-live="polite"
          aria-atomic
          style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', left: -10000 }}
        >
          {message}
        </Text>
      )}
    </Announce.Provider>
  );
}
