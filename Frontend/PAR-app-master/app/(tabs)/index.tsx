import { router } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { ArrowRight, Nfc, QrCode, User } from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ConnectionStatusIndicator } from '@/components/ConnectionStatusIndicator';
import { PendingRequestsList } from '@/components/PendingRequestsList';
import { RecentActivitiesList } from '@/components/RecentActivitiesList';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { UpcomingPaymentsList } from '@/components/UpcomingPaymentsList';
import { WelcomeBanner } from '@/components/WelcomeBanner';
import { Colors } from '@/constants/Colors';
import { useMoonbeamService } from '@/context/MoonbeamServiceContext';
import { useOnboarding } from '@/context/OnboardingContext';
import { useUserProfile } from '@/context/UserProfileContext';
import { useWalletManager } from '@/context/WalletManagerContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import {
  approveDemoSubscription,
  denyDemoSubscription,
  ensureDemoSubscriptionSeed,
  type DemoApprovalRequest,
  type DemoApprovedSubscription,
  getDemoPendingApprovals,
  getDemoApprovedSubscriptions,
  unsubscribeDemoSubscription,
} from '@/services/DemoSubscriptionService';
import { formatAvatarUri } from '@/utils/common';
import { showToast } from '@/utils/Toast';

const FIRST_LAUNCH_KEY = 'portal_first_launch_completed';

export default function Home() {
  const { isLoading, isOnboardingComplete } = useOnboarding();
  const { username, displayName, avatarUri, avatarRefreshKey } = useUserProfile();
  const moonbeamService = useMoonbeamService();
  const walletService = useWalletManager();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0); // For triggering immediate ConnectionStatusIndicator updates
  const [demoPendingApprovals, setDemoPendingApprovals] = useState<DemoApprovalRequest[]>([]);
  const [demoApprovedSubscriptions, setDemoApprovedSubscriptions] = useState<DemoApprovedSubscription[]>([]);
  const [isUnsubscribing, setIsUnsubscribing] = useState<string | null>(null);

  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  const cardBackgroundColor = useThemeColor({}, 'cardBackground');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const surfaceSecondaryColor = useThemeColor({}, 'surfaceSecondary');
  const buttonPrimaryColor = useThemeColor({}, 'buttonPrimary');
  const buttonPrimaryTextColor = useThemeColor({}, 'buttonPrimaryText');
  const buttonDangerColor = '#dc3545';
  const buttonDangerTextColor = '#FFFFFF';

  // This would come from a real user context in the future
  const [userPublicKey, setUserPublicKey] = useState('unknown pubkey');

  useEffect(() => {
    setUserPublicKey(moonbeamService.publicKey || '');
  }, [moonbeamService]);

  // Profile initialization is now handled automatically in UserProfileContext

  const loadDemoApprovals = useCallback(async () => {
    await ensureDemoSubscriptionSeed();
    const [pending, approved] = await Promise.all([
      getDemoPendingApprovals(),
      getDemoApprovedSubscriptions(),
    ]);
    setDemoPendingApprovals(pending);
    setDemoApprovedSubscriptions(approved);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDemoApprovals();
    }, [loadDemoApprovals])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      // Refresh wallet info
      await walletService.refreshWalletInfo();

      // Trigger ConnectionStatusIndicator update
      setRefreshTrigger(prev => prev + 1);
      await loadDemoApprovals();
    } catch (_error) {}
    setRefreshing(false);
  };

  // Memoize the truncated key to prevent recalculation on every render
  const truncatedPublicKey = useMemo(() => {
    if (!userPublicKey) return '';

    // Get screen width to determine how many characters to show
    const screenWidth = Dimensions.get('window').width;

    // Adjust number of characters based on screen width
    let charsToShow = 22;
    if (screenWidth < 375) {
      charsToShow = 8;
    } else if (screenWidth < 414) {
      charsToShow = 14;
    }

    return `${userPublicKey.substring(0, charsToShow)}...${userPublicKey.substring(userPublicKey.length - charsToShow)}`;
  }, [userPublicKey]);

  // Memoize the username display logic - same responsive logic as npub
  // Truncate username only, then always append "@getportal.cc"
  const truncatedUsername = useMemo(() => {
    if (!username) return '';

    // Get screen width to determine how many characters to show (same logic as npub)
    const screenWidth = Dimensions.get('window').width;

    let charsToShow = 22;
    if (screenWidth < 375) {
      charsToShow = 8;
    } else if (screenWidth < 414) {
      charsToShow = 17;
    }

    // Use the same character limit as npub for the username part
    // This gives us responsive truncation that matches npub behavior
    if (username.length > charsToShow) {
      return `${username.substring(0, charsToShow - 3)}...`;
    }

    return username;
  }, [username]);

  // Memoize the display name for welcome text
  // Use display name if available, fallback to username
  const welcomeDisplayName = useMemo(() => {
    const nameToShow = displayName || username;
    if (!nameToShow) return '';

    // Get screen width to determine how many characters to show
    const screenWidth = Dimensions.get('window').width;

    let charsToShow = 25; // Slightly more generous for display names
    if (screenWidth < 375) {
      charsToShow = 12;
    } else if (screenWidth < 414) {
      charsToShow = 20;
    }

    // Truncate if too long
    if (nameToShow.length > charsToShow) {
      return `${nameToShow.substring(0, charsToShow - 3)}...`;
    }

    return nameToShow;
  }, [displayName, username]);

  // Memoize handlers to prevent recreation on every render
  const handleScan = useCallback(async (scanType: 'nfc' | 'qr') => {
    // Determine the navigation path based on scan type
    const pathname = scanType === 'nfc' ? '/nfc' : '/qr';

    // Using 'modal' navigation to ensure cleaner navigation history
    router.push({
      pathname,
      params: {
        source: 'homepage',
        scanType, // Pass the scan type to the destination
        timestamp: Date.now(), // Prevent caching issues
      },
    });

    // Mark welcome banner as viewed when user interacts with scan buttons (same as old behavior)
    try {
      await SecureStore.setItemAsync(FIRST_LAUNCH_KEY, 'true');
    } catch (_e) {}
  }, []);

  // Legacy handler for backward compatibility
  const handleQrScan = useCallback(() => {
    handleScan('qr');
  }, [handleScan]);

  const handleSettingsNavigate = useCallback(() => {
    router.push('/(tabs)/IdentityList');
  }, []);

  // Don't render anything until onboarding state is loaded
  if (isLoading) {
    return (
      <View style={[styles.loaderContainer, { backgroundColor }]}>
        <ActivityIndicator size="large" color={buttonPrimaryColor} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }]} edges={['top']}>
      <ThemedView style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[buttonPrimaryColor]}
              tintColor={buttonPrimaryColor}
              title="Pull to refresh profile"
              titleColor={secondaryTextColor}
            />
          }
        >
          <ThemedView style={styles.header}>
            <View style={styles.headerContent}>
              <TouchableOpacity style={styles.headerLeft} onPress={handleSettingsNavigate}>
                <View style={styles.welcomeRow}>
                  <ThemedText
                    style={styles.welcomeText}
                    numberOfLines={1}
                    ellipsizeMode="middle"
                  >
                    {username ? (
                      <>
                        Welcome back,{' '}
                        <ThemedText style={styles.welcomeNameBold}>{welcomeDisplayName}</ThemedText>{' '}
                        👋
                      </>
                    ) : (
                      'Welcome back 👋'
                    )}
                  </ThemedText>
                  <ConnectionStatusIndicator size={10} triggerRefresh={refreshTrigger} />
                </View>
                <View style={styles.userInfoContainer}>
                  {/* Profile Avatar */}
                  <View
                    style={[styles.avatarContainer, { backgroundColor: surfaceSecondaryColor }]}
                  >
                    {avatarUri ? (
                      <Image
                        source={{ uri: formatAvatarUri(avatarUri, avatarRefreshKey) || '' }}
                        style={styles.avatar}
                      />
                    ) : (
                      <View
                        style={[styles.avatarPlaceholder, { backgroundColor: buttonPrimaryColor }]}
                      >
                        <User size={24} color={buttonPrimaryTextColor} />
                      </View>
                    )}
                  </View>

                  <View style={styles.userTextContainer}>
                    {username ? (
                      <ThemedText
                        style={styles.username}
                        numberOfLines={1}
                        ellipsizeMode="clip"
                      >
                        <ThemedText style={styles.usernameBold}>{truncatedUsername}</ThemedText>
                        <ThemedText style={styles.usernameBold}>@par.app</ThemedText>
                      </ThemedText>
                    ) : null}
                    <ThemedText
                      style={styles.publicKey}
                    >
                      {truncatedPublicKey}
                    </ThemedText>
                  </View>
                </View>
              </TouchableOpacity>
              <View style={styles.headerButtonsContainer}>
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[styles.nfcButton, { backgroundColor: buttonPrimaryColor }]}
                    onPress={() => handleScan('nfc')}
                  >
                    <ThemedText style={[styles.nfcText, { color: buttonPrimaryTextColor }]}>
                      Contactless
                    </ThemedText>
                    <Nfc size={24} color={buttonPrimaryTextColor} />
                  </TouchableOpacity>
                </View>
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[styles.qrButton, { backgroundColor: buttonPrimaryColor }]}
                    onPress={() => handleScan('qr')}
                  >
                    <ThemedText style={[styles.qrText, { color: buttonPrimaryTextColor }]}>
                      Scan QR
                    </ThemedText>
                    <QrCode size={24} color={buttonPrimaryTextColor} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ThemedView>

          <WelcomeBanner />

          <View style={styles.demoSection}>
            <ThemedText type="title" style={styles.demoTitle}>
              Approvals
            </ThemedText>
            {demoPendingApprovals.length === 0 ? (
              <View style={styles.demoCard}>
                <ThemedText style={{ color: secondaryTextColor }}>
                  No approvals pending.
                </ThemedText>
              </View>
            ) : (
              demoPendingApprovals.map(request => (
                <View
                  key={request.id}
                  style={styles.demoCard}
                >
                  <ThemedText type="subtitle">{request.serviceName}</ThemedText>
                  <ThemedText style={styles.captionText}>
                    Polkadot EVM Demo
                  </ThemedText>
                  <ThemedText style={{ color: secondaryTextColor, marginTop: 4 }}>
                    {request.amount} {request.currency} • {request.recurrenceLabel}
                  </ThemedText>
                  <View style={styles.demoActions}>
                    <TouchableOpacity
                      style={[styles.demoActionBtn, { backgroundColor: buttonPrimaryColor }]}
                      onPress={async () => {
                        await approveDemoSubscription(request.id);
                        await loadDemoApprovals();
                        showToast('Subscription approved on Polkadot EVM', 'success');
                      }}
                    >
                      <ThemedText style={styles.buttonText}>Approve</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.demoActionBtn, styles.secondaryBtn]}
                      onPress={async () => {
                        await denyDemoSubscription(request.id);
                        await loadDemoApprovals();
                      }}
                    >
                      <ThemedText style={{ color: buttonDangerColor }}>Deny</ThemedText>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* New Approved Subscriptions Section */}
          <View style={styles.demoSection}>
            <ThemedText type="title" style={styles.demoTitle}>
              Subscribed
            </ThemedText>
            {demoApprovedSubscriptions.length === 0 ? (
              <View style={styles.demoCard}>
                <ThemedText style={{ color: secondaryTextColor }}>
                  No active subscriptions.
                </ThemedText>
              </View>
            ) : (
              demoApprovedSubscriptions.map(sub => (
                <View
                  key={sub.id}
                  style={[
                    styles.demoCard,
                    sub.status === 'cancelled' && { opacity: 0.5 },
                  ]}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <ThemedText type="subtitle">{sub.serviceName}</ThemedText>
                    {sub.status === 'cancelled' && (
                      <ThemedText style={styles.statusText}>
                        CANCELLED
                      </ThemedText>
                    )}
                  </View>
                  <ThemedText style={{ color: secondaryTextColor, marginTop: 4 }}>
                    {sub.amount} {sub.currency} • {sub.recurrenceLabel}
                  </ThemedText>
                  <ThemedText style={styles.captionText}>
                    Approved: {new Date(sub.approvedAt).toLocaleDateString()}
                  </ThemedText>
                  {sub.status === 'active' && (
                    <View style={styles.demoActions}>
                      <TouchableOpacity
                        style={[
                          styles.demoActionBtn,
                          styles.secondaryBtn,
                          isUnsubscribing === sub.id && { opacity: 0.7 },
                        ]}
                        disabled={isUnsubscribing === sub.id}
                        onPress={async () => {
                          setIsUnsubscribing(sub.id);
                          showToast('Unsubscribing...', 'success');
                          // Simulate blockchain delay
                          await new Promise(resolve => setTimeout(resolve, 1500));
                          await unsubscribeDemoSubscription(sub.id);
                          await loadDemoApprovals();
                          setIsUnsubscribing(null);
                          showToast('Successfully unsubscribed', 'success');
                        }}
                      >
                        <ThemedText style={{ color: buttonDangerColor }}>
                          {isUnsubscribing === sub.id ? 'Processing...' : 'Unsubscribe'}
                        </ThemedText>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))
            )}
          </View>

          {/* Pending Requests Section */}
          <PendingRequestsList />

          {/* Upcoming Payments Section */}
          <UpcomingPaymentsList />

          {/* Recent Activities Section */}
          <RecentActivitiesList />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 24,
  },
  headerContent: {
    width: '100%',
  },
  headerLeft: {
    flex: 1,
  },
  headerButtonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 24,
  },
  welcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  welcomeText: {
    fontSize: 13,
    fontWeight: '400',
    color: '#B3A9C9',
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2A1A3A',
    overflow: 'hidden',
  },
  avatar: {
    width: 56,
    height: 56,
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  username: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  publicKey: {
    fontSize: 13,
    fontWeight: '400',
    color: '#B3A9C9',
  },
  buttonContainer: {
    flex: 1,
  },
  nfcButton: {
    height: 54,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  qrButton: {
    height: 54,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  nfcText: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  qrText: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeNameBold: {
    fontWeight: '600',
    color: '#FFFFFF',
  },
  usernameBold: {
    fontWeight: '600',
  },
  demoSection: {
    marginTop: 16,
    marginBottom: 16,
    paddingHorizontal: 24,
  },
  demoTitle: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 16,
    color: '#FFFFFF',
  },
  demoCard: {
    backgroundColor: '#2A1A3A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#3A2A4A',
  },
  demoActions: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 12,
  },
  demoActionBtn: {
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  secondaryBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#3A2A4A',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  captionText: {
    fontSize: 13,
    color: '#B3A9C9',
    marginTop: 4,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#dc3545',
  },
});
