import { useFocusEffect } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { Wallet } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { SvgUri } from 'react-native-svg';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Colors } from '@/constants/Colors';
import { useOnboarding } from '@/context/OnboardingContext';
import { usePortalApp } from '@/context/PortalAppContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { showToast } from '@/utils/Toast';

const REVOLUT_BANNER_DISMISSED_KEY = 'portal_revolut_banner_dismissed';
const FIRST_LAUNCH_KEY = 'portal_first_launch_completed';

export function WelcomeBanner() {
  const cardBackgroundColor = useThemeColor({}, 'cardBackground');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const buttonPrimaryColor = useThemeColor({}, 'buttonPrimary');
  const buttonPrimaryTextColor = useThemeColor({}, 'buttonPrimaryText');

  const [isDismissed, setIsDismissed] = useState<boolean | null>(null);
  const [selectedAmount, setSelectedAmount] = useState<number>(10);
  const [visible, setVisible] = useState<boolean>(false);

  const { isOnboardingComplete, isLoading } = useOnboarding();
  const appService = usePortalApp();

  const checkFirstLaunch = useCallback(async () => {
    try {
      if (isLoading) return;

      if (!isOnboardingComplete) {
        setVisible(false);
        return;
      }

      const firstLaunch = await SecureStore.getItemAsync(FIRST_LAUNCH_KEY);
      setVisible(firstLaunch !== 'true');
    } catch (_e) {
      setVisible(false);
    }
  }, [isOnboardingComplete, isLoading]);

  useEffect(() => {
    checkFirstLaunch();
  }, [checkFirstLaunch]);

  // Re-check FIRST_LAUNCH_KEY when screen comes into focus
  // This ensures banner hides immediately after scan button click
  useFocusEffect(
    useCallback(() => {
      checkFirstLaunch();
    }, [checkFirstLaunch])
  );

  useEffect(() => {
    const checkDismissed = async () => {
      try {
        const dismissed = await SecureStore.getItemAsync(REVOLUT_BANNER_DISMISSED_KEY);
        setIsDismissed(dismissed === 'true');
      } catch (_e) {
        setIsDismissed(false);
      }
    };
    checkDismissed();
  }, []);

  useEffect(() => {
    if (Object.values(appService.pendingRequests).length > 0) {
      // Auto-dismiss when pending requests appear (same as old behavior)
      const autoDismiss = async () => {
        try {
          await SecureStore.setItemAsync(FIRST_LAUNCH_KEY, 'true');
          setVisible(false);
        } catch (_e) {}
      };
      autoDismiss();
    }
  }, [appService.pendingRequests]);

  const handleDismiss = useCallback(async () => {
    try {
      await SecureStore.setItemAsync(REVOLUT_BANNER_DISMISSED_KEY, 'true');
      setIsDismissed(true);
      await SecureStore.setItemAsync(FIRST_LAUNCH_KEY, 'true');
      setVisible(false);
    } catch (_e) {}
  }, []);

  const handleRevolutPay = useCallback(() => {
    showToast('Revolut Pay is not yet implemented', 'error');
  }, []);

  if (isDismissed === null || isDismissed === true || !visible) {
    return null;
  }

  return (
    <View style={styles.welcomeContainer}>
      <ThemedView style={styles.welcomeCard}>
        <ThemedText
          type="title"
          style={styles.welcomeTitle}
        >
          Welcome to PAR!
        </ThemedText>

        <ThemedText
          style={styles.welcomeSubtitle}
        >
          Your sovereign gateway to the PAR Polkadot EVM ecosystem
        </ThemedText>

        <View style={styles.illustrationContainer}>
          <Wallet size={80} color={buttonPrimaryColor} style={styles.illustration} />
        </View>

        <ThemedText
          style={styles.welcomeDescription}
        >
          Get started by adding funds to your wallet via Revolut.
        </ThemedText>

        {/* Revolut refill amount selection */}
        <View style={styles.revolutAmountButtons}>
          {[10, 25, 50].map(amount => (
            <TouchableOpacity
              key={amount}
              style={[
                styles.revolutAmountButton,
                {
                  backgroundColor: selectedAmount === amount ? buttonPrimaryColor : 'transparent',
                  borderColor: selectedAmount === amount ? buttonPrimaryColor : '#3A2A4A',
                },
              ]}
              onPress={() => setSelectedAmount(amount)}
            >
              <ThemedText
                style={[
                  styles.revolutAmountText,
                  { color: selectedAmount === amount ? '#FFFFFF' : '#B3A9C9' },
                ]}
              >
                €{amount}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>

        {/* Revolut Pay button */}
        <View style={styles.revolutPayContainer}>
          <TouchableOpacity
            style={[styles.revolutPayButton, { backgroundColor: buttonPrimaryColor }]}
            onPress={handleRevolutPay}
          >
            <SvgUri
              uri="https://cdn.brandfetch.io/idkTaHd18D/theme/light/symbol.svg?c=1dxbfHSJFAPEGdCLU4o5B"
              width={90}
              height={30}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.dismissButton} onPress={handleDismiss}>
          <ThemedText style={styles.dismissText}>
            Dismiss
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  welcomeContainer: {
    paddingHorizontal: 24,
    marginTop: 16,
    marginBottom: 8,
  },
  welcomeCard: {
    backgroundColor: '#2A1A3A',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#3A2A4A',
  },
  welcomeTitle: {
    fontSize: 26,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
    color: '#FFFFFF',
  },
  welcomeSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    color: '#B3A9C9',
  },
  illustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  illustration: {
    opacity: 0.8,
  },
  welcomeDescription: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 24,
    color: '#B3A9C9',
    paddingHorizontal: 8,
  },
  revolutAmountButtons: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  revolutAmountButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    minWidth: 80,
    alignItems: 'center',
    borderWidth: 1,
  },
  revolutAmountText: {
    fontSize: 16,
    fontWeight: '600',
  },
  revolutPayContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  revolutPayButton: {
    height: 54,
    paddingHorizontal: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 200,
  },
  dismissButton: {
    marginTop: 8,
    alignItems: 'center',
    paddingVertical: 12,
  },
  dismissText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#B3A9C9',
  },
});
