import { Tabs } from 'expo-router';
import {
  Bug,
  Coins,
  Home,
  List,
  Receipt,
  Settings,
  Ticket,
  UserSquare2,
  Wallet,
} from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HapticTab } from '@/components/HapticTab';

// Memoized tab icons to prevent unnecessary re-rendering
const HomeIcon = React.memo(({ color }: { color: string }) => <Home size={24} color={color} />);

const SubscriptionIcon = React.memo(({ color }: { color: string }) => (
  <Receipt size={24} color={color} />
));

const TicketIcon = React.memo(({ color }: { color: string }) => <Ticket size={24} color={color} />);

const IdentityIcon = React.memo(({ color }: { color: string }) => (
  <UserSquare2 size={24} color={color} />
));

const SettingsIcon = React.memo(({ color }: { color: string }) => (
  <Settings size={24} color={color} />
));

const DebugIcon = React.memo(({ color }: { color: string }) => <Bug size={24} color={color} />);

const WalletIcon = React.memo(({ color }: { color: string }) => <Wallet size={24} color={color} />);
const VaultIcon = React.memo(({ color }: { color: string }) => <Coins size={24} color={color} />);

const ListIcon = React.memo(({ color }: { color: string }) => <List size={24} color={color} />);

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const tabBarBackgroundColor = '#1D1128';
  const tabBarActiveTintColor = '#6C4AB6';
  const tabBarInactiveTintColor = '#B3A9C9';

  // Memoize tab options to prevent recreation on every render
  const screenOptions = useMemo(
    () => ({
      tabBarActiveTintColor,
      tabBarInactiveTintColor,
      headerShown: false,
      tabBarStyle: {
        paddingTop: 16,
        alignItems: 'center' as const,
        backgroundColor: tabBarBackgroundColor,
        height: Platform.OS === 'ios' ? 88 : 74,
        borderTopWidth: 1,
        borderTopColor: '#3A2A4A',
        paddingBottom: Platform.OS === 'ios' ? insets.bottom : 12,
        shadowColor: 'transparent',
        elevation: 0,
      },
      tabBarHideOnKeyboard: true,
      tabBarButton: (props: any) => <HapticTab {...props} />,
      // Preload adjacent tabs for smoother navigation
      lazy: false,
      // Optimize tab transition animation
      animationEnabled: true,
      // Preventing excessive re-renders
      freezeOnBlur: false,
      // Use hardware acceleration where possible
      detachInactiveScreens: false,
    }),
    [insets.bottom, tabBarBackgroundColor, tabBarActiveTintColor, tabBarInactiveTintColor]
  );

  return (
    <Tabs screenOptions={screenOptions}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }: { color: string }) => <HomeIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="Activities"
        options={{
          title: 'Activities',
          tabBarIcon: ({ color }: { color: string }) => <ListIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="Subscriptions"
        options={{
          title: 'Subscriptions',
          tabBarIcon: ({ color }: { color: string }) => <SubscriptionIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="Tickets"
        options={{
          title: 'Tickets',
          tabBarIcon: ({ color }: { color: string }) => <TicketIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="Wallet"
        options={{
          title: 'Wallet',
          tabBarIcon: ({ color }: { color: string }) => <WalletIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="Vault"
        options={{
          title: 'Vault',
          tabBarIcon: ({ color }: { color: string }) => <VaultIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="Settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }: { color: string }) => <SettingsIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="Debug"
        options={{
          title: 'Debug',
          tabBarIcon: ({ color }: { color: string }) => <DebugIcon color={color} />,
          href: null, // Hidden from tabs, accessible via Settings in dev mode
        }}
      />
      <Tabs.Screen
        name="Certificates"
        options={{
          title: 'Certificates',
          tabBarIcon: ({ color }: { color: string }) => <IdentityIcon color={color} />,
          href: null, // This hides the tab from the tab bar
        }}
      />
      <Tabs.Screen
        name="IdentityList"
        options={{
          title: 'Identities',
          tabBarIcon: ({ color }: { color: string }) => <IdentityIcon color={color} />,
          href: null, // This hides the tab from the tab bar
        }}
      />
    </Tabs>
  );
}
