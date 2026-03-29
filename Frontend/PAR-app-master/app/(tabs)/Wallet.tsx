import { useFocusEffect, useRouter } from 'expo-router';
import { Send, User } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useDebouncedCallback } from 'use-debounce';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useCurrency } from '@/context/CurrencyContext';
import { useDatabaseContext } from '@/context/DatabaseContext';
import { useMoonbeamService } from '@/context/MoonbeamServiceContext';
import { useWalletManager } from '@/context/WalletManagerContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { WALLET_TYPE } from '@/models/WalletType';
import type { BreezService } from '@/services/BreezService';
import { CurrencyConversionService } from '@/services/CurrencyConversionService';
import type { Nip05Contact } from '@/services/DatabaseService';
import type { WalletInfo } from '@/utils/types';

interface ContactWithProfile extends Nip05Contact {
  displayName?: string | null;
  avatarUri?: string | null;
  username?: string;
}

export default function MyWalletManagementSecret() {
  const router = useRouter();

  const { executeOperation } = useDatabaseContext();
  const { preferredCurrency, getCurrentCurrencySymbol } = useCurrency();

  const { isWalletManagerInitialized, getWallet } = useWalletManager();
  const [breezWallet, setBreezWallet] = useState<BreezService | null>(null);
  const [walletInfo, setWalletInfo] = useState<WalletInfo | null>(null);
  const [contacts, setContacts] = useState<ContactWithProfile[]>([]);
  const [areContactsLoading, setAreContactsLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState('');

  const { fetchProfile, isInitialized } = useMoonbeamService();

  const getContacts = useCallback(async () => {
    const savedContacts = await executeOperation(db => db.getRecentNip05Contacts(5));

    // Enrich contacts with profile data
    const enrichedContacts: ContactWithProfile[] = [];
    for (const contact of savedContacts) {
      const enriched: ContactWithProfile = {
        displayName: null,
        avatarUri: null,
        username: undefined,
        ...contact,
      };
      try {
        const fullProfile = await fetchProfile(contact.npub);
        enriched.displayName = fullProfile.displayName ?? null;
        enriched.avatarUri = fullProfile.avatarUri ?? null;
        enriched.username = fullProfile.username;
      } catch (_error) {}
      enrichedContacts.push(enriched);
    }
    setContacts(enrichedContacts);
  }, [executeOperation, fetchProfile]);

  useEffect(() => {
    if (isInitialized) {
      getContacts();
    }
  }, [getContacts, isInitialized]);

  type Nip05Contacts = Record<string, string>;
  const fetchNip05Contacts = async () => {
    const url = `https://par.app/.well-known/moonbeam.json`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    const data = await response.json();
    if (data.names && typeof data.names === 'object') {
      return data.names as Nip05Contacts;
    }

    if (typeof data === 'object') {
      return data as Nip05Contacts;
    }

    throw new Error('Unexpected NIP05 response format');
  };

  const debouncedSearch = useDebouncedCallback(async (filter: string) => {
    setAreContactsLoading(true);
    try {
      if (!filter.trim()) {
        if (isInitialized) {
          await getContacts();
        }
        return;
      }

      const contacts = await fetchNip05Contacts();
      const filteredUsernames = Object.keys(contacts)
        .filter(username => username.includes(filter))
        .slice(0, 20);

      const contactsToShow: ContactWithProfile[] = [];
      for (const filteredUsername of filteredUsernames) {
        const fullProfile = await fetchProfile(contacts[filteredUsername]);

        contactsToShow.push({
          id: 0,
          npub: fullProfile.npub,
          created_at: Math.floor(Date.now() / 1000),
          avatarUri: fullProfile.avatarUri ?? null,
          displayName: fullProfile.displayName ?? null,
          username: filteredUsername,
        });
      }

      setContacts(contactsToShow);
    } catch (_error) {
    } finally {
      setAreContactsLoading(false);
    }
  }, 400);

  useEffect(() => {
    debouncedSearch(activeFilter);
  }, [activeFilter, debouncedSearch]);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);
  const [convertedAmount, setConvertedAmount] = useState(0);
  const [reverseCurrency, setReverseCurrency] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const primaryTextColor = useThemeColor({}, 'textPrimary');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const buttonPrimaryColor = useThemeColor({}, 'buttonPrimary');
  const buttonPrimaryTextColor = useThemeColor({}, 'buttonPrimaryText');
  const cardBackground = useThemeColor({}, 'cardBackground');
  const inputBorderColor = useThemeColor({}, 'inputBorder');
  const inputBackground = useThemeColor({}, 'inputBackground');
  const placeholderColor = useThemeColor({}, 'inputPlaceholder');

  useEffect(() => {
    let active = true;

    if (isWalletManagerInitialized) {
      getWallet(WALLET_TYPE.BREEZ)
        .then(wallet => {
          if (active) setBreezWallet(wallet);
        })
        .catch(_error => {});
    }

    return () => {
      active = false;
    };
  }, [getWallet, isWalletManagerInitialized]);

  useFocusEffect(
    useCallback(() => {
      if (breezWallet == null) return;

      const id = setInterval(async () => {
        const info = await breezWallet.getWalletInfo();
        setWalletInfo(info);

        const converted = await CurrencyConversionService.convertAmount(
          Number(info.balanceInSats),
          'sats',
          preferredCurrency
        );

        setConvertedAmount(converted);
      }, 1000);
      return () => clearInterval(id);
    }, [breezWallet, preferredCurrency])
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }]} edges={['top']}>
      <ThemedView style={[styles.container, { backgroundColor }]}>
        <ThemedView style={[styles.header, { backgroundColor }]}>
          <ThemedText type="title" style={{ color: primaryTextColor }}>
            Your Wallet
          </ThemedText>
        </ThemedView>
        <ThemedView style={styles.content}>
          <TouchableOpacity 
            style={styles.balanceCard}
            onPress={() => setReverseCurrency(curr => !curr)}
          >
            <ThemedText style={styles.balanceLabel}>
              Total Balance
            </ThemedText>
            <ThemedText style={styles.balanceAmount}>
              {reverseCurrency ? convertedAmount.toFixed(2) : (walletInfo?.balanceInSats ?? 0)}{' '}
              <ThemedText style={styles.currencySymbol}>
                {reverseCurrency ? getCurrentCurrencySymbol() : 'sats'}
              </ThemedText>
            </ThemedText>
          </TouchableOpacity>
          <ThemedView style={styles.contactsSection}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Recent Contacts</ThemedText>
            
            <ThemedView style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                onChangeText={text => setActiveFilter(text.toLocaleLowerCase())}
                placeholder="Search contact..."
                placeholderTextColor={placeholderColor}
              />
            </ThemedView>

            <ThemedView style={{ flex: 1 }}>
              {areContactsLoading ? (
                <ThemedView style={styles.loaderContainer}>
                  <ActivityIndicator size="large" color="#6C4AB6" />
                </ThemedView>
              ) : contacts.length === 0 ? (
                <ThemedView style={styles.emptyContainer}>
                  <ThemedText style={{ color: secondaryTextColor }}>
                    No recent contacts found
                  </ThemedText>
                </ThemedView>
              ) : (
                <ScrollView 
                  style={{ flex: 1 }}
                  showsVerticalScrollIndicator={false}
                >
                  {contacts?.map((contact) => {
                    let firstLine: string, secondLine: string;

                    if (contact.displayName) {
                      firstLine = contact.displayName;
                      secondLine = contact.username ?? '';
                    } else {
                      firstLine = contact.username ?? contact.npub;
                      secondLine = '';
                    }

                    return (
                      <TouchableOpacity
                        key={contact.npub}
                        style={styles.contactItem}
                        onPress={() => {
                          router.push(`/breezwallet/receive?npub=${contact.npub}`);
                        }}
                      >
                        <View style={styles.contactContent}>
                          <View style={styles.avatarWrapper}>
                            {contact.avatarUri ? (
                              <Image
                                source={{ uri: contact.avatarUri }}
                                style={styles.contactAvatar}
                              />
                            ) : (
                              <View style={styles.contactAvatarPlaceholder}>
                                <User size={20} color="#FFFFFF" />
                              </View>
                            )}
                          </View>

                          <View style={styles.contactInfo}>
                            <ThemedText style={styles.contactName}>{firstLine}</ThemedText>
                            {secondLine ? (
                              <ThemedText style={styles.contactUsername}>
                                @{secondLine}
                              </ThemedText>
                            ) : null}
                          </View>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}
            </ThemedView>
          </ThemedView>
          <ThemedView style={styles.actionContainer}>
            <ThemedView style={styles.actionRow}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => router.push('/breezwallet/receive')}
              >
                <View style={styles.actionButtonContent}>
                  <Send
                    color="#FFFFFF"
                    size={22}
                    style={{ transform: [{ rotateX: '180deg' }] }}
                  />
                  <ThemedText style={styles.actionButtonText}>
                    Receive
                  </ThemedText>
                </View>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() =>
                  router.push({
                    pathname: '/qr',
                    params: {
                      mode: 'lightning',
                    },
                  })
                }
              >
                <View style={styles.actionButtonContent}>
                  <Send color="#FFFFFF" size={22} />
                  <ThemedText style={styles.actionButtonText}>
                    Send
                  </ThemedText>
                </View>
              </TouchableOpacity>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1D1128',
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  balanceCard: {
    backgroundColor: '#2A1A3A',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#3A2A4A',
    alignItems: 'center',
    marginBottom: 32,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#B3A9C9',
    marginBottom: 8,
    fontWeight: '500',
  },
  balanceAmount: {
    fontSize: 34,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  currencySymbol: {
    fontSize: 20,
    color: '#B3A9C9',
    fontWeight: '400',
  },
  contactsSection: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
    color: '#FFFFFF',
  },
  searchContainer: {
    marginBottom: 20,
  },
  searchInput: {
    height: 54,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#FFFFFF',
    backgroundColor: '#2A1A3A',
    borderWidth: 1,
    borderColor: '#3A2A4A',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 40,
  },
  contactItem: {
    marginBottom: 16,
  },
  contactContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A1A3A',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#3A2A4A',
  },
  avatarWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 16,
    overflow: 'hidden',
    backgroundColor: '#1D1128',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactAvatar: {
    width: 48,
    height: 48,
  },
  contactAvatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#6C4AB6',
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  contactUsername: {
    fontSize: 14,
    color: '#B3A9C9',
    marginTop: 2,
  },
  actionContainer: {
    paddingVertical: 24,
    backgroundColor: 'transparent',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 16,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#6C4AB6',
    borderRadius: 12,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
