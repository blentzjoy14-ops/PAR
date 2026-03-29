import { Asset } from 'expo-asset';
import { Stack, useGlobalSearchParams, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { nip19 } from 'nostr-tools';
import { Suspense, useEffect } from 'react';
import { Appearance, Platform, SafeAreaView, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Helper to convert nsec or npub to hex
const keyToHex = (key: string): string => {
  try {
    const { type, data } = nip19.decode(key);
    if (type === 'nsec' || type === 'npub') {
      return data as string;
    }
  } catch (e) {
    // ignore
  }
  return key; // fallback
};

import { AppLifecycleHandler } from '@/components/AppLifecycleHandler';
import { AppLockScreen } from '@/components/AppLockScreen';
import { DevTag } from '@/components/DevTag';
import { Colors } from '@/constants/Colors';
import { DATABASE_NAME } from '@/constants/Database';
import { ActivitiesProvider } from '@/context/ActivitiesContext';
import { AppLockProvider } from '@/context/AppLockContext';
import { CurrencyProvider } from '@/context/CurrencyContext';
import { DatabaseProvider } from '@/context/DatabaseContext';
import { DeeplinkProvider } from '@/context/DeeplinkContext';
import { ECashProvider } from '@/context/ECashContext';
import { KeyProvider, useKey } from '@/context/KeyContext';
import MoonbeamServiceProvider, { useMoonbeamService } from '@/context/MoonbeamServiceContext';
import { OnboardingProvider, useOnboarding } from '@/context/OnboardingContext';
import { PaymentControllerProvider } from '@/context/PaymentControllerContext';
import { PendingRequestsProvider } from '@/context/PendingRequestsContext';
import { PortalAppProvider } from '@/context/PortalAppContext';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { UserProfileProvider } from '@/context/UserProfileContext';
import WalletManagerContextProvider from '@/context/WalletManagerContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import migrateDbIfNeeded from '@/migrations/DatabaseMigrations';
import registerPubkeysForPushNotificationsAsync from '@/services/NotificationService';

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

const NotificationConfigurator = () => {
  const { publicKey } = useMoonbeamService();

  useEffect(() => {
    if (Platform.OS === 'web') {
      return;
    }

    let Notifications;
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      Notifications = require('expo-notifications') as typeof import('expo-notifications');
    } catch (_e) {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      Notifications = require('@/utils/mockNotifications') as any;
    }

    if (publicKey) {
      registerPubkeysForPushNotificationsAsync([keyToHex(publicKey)]).catch((_error: any) => {});
    }

    const notificationListener = Notifications.addNotificationReceivedListener(_notification => {});

    const responseListener = Notifications.addNotificationResponseReceivedListener(_response => {});

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, [publicKey]);

  return null;
};

// Function to preload images for performance
const preloadImages = async () => {
  try {
    // Preload any local assets needed on startup
    const assetPromises = [
      Asset.loadAsync(require('../assets/images/appLogo.png')),
      // Add any other assets that need to be preloaded here
    ];

    await Promise.all(assetPromises);
  } catch (_error) {}
};

// Status bar wrapper that respects theme
const ThemedStatusBar = () => {
  return (
    <StatusBar
      style="light"
      backgroundColor="#1D1128"
    />
  );
};

// Loading screen content that respects theme
const LoadingScreenContent = () => {
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor }}>
      <ThemedStatusBar />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: textColor }}>Loading...</Text>
      </View>
    </SafeAreaView>
  );
};

// AuthenticatedAppContent renders the actual app content after authentication checks
const AuthenticatedAppContent = () => {
  const { isLoading: onboardingLoading } = useOnboarding();
  const { mnemonic, nsec, isLoading } = useKey();
  const backgroundColor = useThemeColor({}, 'background');

  // Show loading screen with proper background while contexts are loading
  if (onboardingLoading || isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor }}>
        <LoadingScreenContent />
      </View>
    );
  }

  return (
    <ECashProvider mnemonic={mnemonic || ''} nsec={nsec || ''}>
      <MoonbeamServiceProvider mnemonic={mnemonic || ''} nsec={nsec || ''}>
        <WalletManagerContextProvider>
          <PortalAppProvider>
            <UserProfileProvider>
              <ActivitiesProvider>
                <PendingRequestsProvider>
                  <PaymentControllerProvider>
                    <DeeplinkProvider>
                      <NotificationConfigurator />
                      <Stack
                        screenOptions={{
                          headerShown: false,
                          contentStyle: { backgroundColor },
                        }}
                      />
                    </DeeplinkProvider>
                  </PaymentControllerProvider>
                </PendingRequestsProvider>
              </ActivitiesProvider>
            </UserProfileProvider>
          </PortalAppProvider>
        </WalletManagerContextProvider>
      </MoonbeamServiceProvider>
    </ECashProvider>
  );
};

// Themed root view wrapper
const ThemedRootView = () => {
  const backgroundColor = useThemeColor({}, 'background');

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor }}>
      <ThemedStatusBar />
      <AppLockProvider>
        <OnboardingProvider>
          <AppLifecycleHandler />
          <AuthenticatedAppContent />
        </OnboardingProvider>
        <AppLockScreen />
      </AppLockProvider>
      <DevTag />
    </GestureHandlerRootView>
  );
};

export default function RootLayout() {
  const pathname = usePathname();
  const globalParams = useGlobalSearchParams();

  useEffect(() => {
    if (pathname) {
      const entries: [string, string][] = Object.entries(globalParams).flatMap(([key, value]) => {
        if (value === undefined) return [];
        return Array.isArray(value)
          ? value.map(v => [key, String(v)] as [string, string])
          : [[key, String(value)] as [string, string]];
      });
      const queryString = new URLSearchParams(entries).toString();
      const _fullPath = queryString ? `${pathname}?${queryString}` : pathname;
    }
  }, [pathname, globalParams]);

  useEffect(() => {
    async function prepare() {
      try {
        // Preload required assets
        await preloadImages();

        // Increase delay to ensure all SecureStore operations complete on first launch
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (_error) {
        // Set ready to true even on error to prevent infinite loading
      } finally {
        await SplashScreen.hideAsync();
      }
    }

    prepare();
  }, []);

  // Suspense fallback with splash screen background to prevent white flash
  const SuspenseFallback = () => {
    const bg = '#1D1128';
    return (
      <View style={{ flex: 1, backgroundColor: bg }}>
        <StatusBar style="light" backgroundColor={bg} />
      </View>
    );
  };

  return (
    <Suspense fallback={<SuspenseFallback />}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded} useSuspense={true}>
        <KeyProvider>
          <DatabaseProvider>
            <ThemeProvider>
              <CurrencyProvider>
                <ThemedRootView />
              </CurrencyProvider>
            </ThemeProvider>
          </DatabaseProvider>
        </KeyProvider>
      </SQLiteProvider>
    </Suspense>
  );
}
