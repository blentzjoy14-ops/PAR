import * as Clipboard from 'expo-clipboard';
import { requestMediaLibraryPermissionsAsync } from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';
import { ArrowLeft, Copy, Edit, Pencil, User } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useMoonbeamService } from '@/context/MoonbeamServiceContext';
import { useUserProfile } from '@/context/UserProfileContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { AppLockService } from '@/services/AppLockService';
import {
  cancelActiveFilePicker,
  isFilePickerActive,
  launchImagePickerWithAutoCancel,
} from '@/services/FilePickerService';
import { formatAvatarUri } from '@/utils/common';
import { showToast } from '@/utils/Toast';
import type { Identity } from '@/utils/types';

export type IdentityListProps = {
  onManageIdentity: (identity: Identity) => void;
  onDeleteIdentity: (identity: Identity) => void;
};

export default function IdentityList({ onManageIdentity }: IdentityListProps) {
  const router = useRouter();

  // Profile management state
  const {
    username,
    displayName,
    avatarUri,
    networkUsername,
    networkDisplayName,
    networkAvatarUri,
    setAvatarUri,
    setProfile,
    isProfileEditable,
    fetchProfile,
  } = useUserProfile();
  const moonbeamService = useMoonbeamService();
  const [usernameInput, setUsernameInput] = useState('');
  const [displayNameInput, setDisplayNameInput] = useState('');
  const [localAvatarUri, setLocalAvatarUri] = useState<string | null>(null);
  const [localAvatarRefreshKey, setLocalAvatarRefreshKey] = useState<number>(Date.now());
  const [profileIsLoading, setProfileIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Refs to track current values for cleanup
  const localAvatarUriRef = useRef<string | null>(null);
  const networkAvatarUriRef = useRef<string | null>(null);
  const savedSuccessfullyRef = useRef<boolean>(false);
  const previousAvatarUriRef = useRef<string | null>(null);

  // Keep refs in sync with state
  useEffect(() => {
    localAvatarUriRef.current = localAvatarUri;
  }, [localAvatarUri]);

  useEffect(() => {
    networkAvatarUriRef.current = networkAvatarUri;
  }, [networkAvatarUri]);

  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  const cardBackground = useThemeColor({}, 'cardBackground');
  const textPrimary = useThemeColor({}, 'textPrimary');
  const textSecondary = useThemeColor({}, 'textSecondary');
  const buttonPrimary = useThemeColor({}, 'buttonPrimary');
  const buttonPrimaryText = useThemeColor({}, 'buttonPrimaryText');
  const statusConnectedColor = useThemeColor({}, 'statusConnected');

  // Reset local state to network values when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      setUsernameInput(networkUsername || username || '');
      setDisplayNameInput(networkDisplayName || displayName || '');

      const avatarUriChanged = networkAvatarUri !== previousAvatarUriRef.current;
      if (avatarUriChanged) {
        setLocalAvatarRefreshKey(Date.now());
        previousAvatarUriRef.current = networkAvatarUri;
      }

      setLocalAvatarUri(networkAvatarUri);
      savedSuccessfullyRef.current = false;
    }, [networkUsername, networkDisplayName, networkAvatarUri, username, displayName])
  );

  const handleAvatarPress = async () => {
    if (!isProfileEditable) {
      Alert.alert(
        'Profile Sync in Progress',
        'Please wait for profile synchronization to complete before making changes.'
      );
      return;
    }

    AppLockService.enableLockSuppression('image-picker');

    try {
      const permissionResult = await requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          'You need to allow access to your photos to change your avatar.'
        );
        AppLockService.disableLockSuppression('image-picker');
        return;
      }

      const result = await launchImagePickerWithAutoCancel({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        allowsMultipleSelection: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newUri = result.assets[0].uri;
        setLocalAvatarUri(newUri);
        setLocalAvatarRefreshKey(Date.now());
        previousAvatarUriRef.current = newUri;
      }
    } catch (error) {
      console.error('Error selecting image:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to select image';
      Alert.alert('Error', `${errorMessage}. Please try again.`);
    } finally {
      setTimeout(() => {
        if (isFilePickerActive()) {
          cancelActiveFilePicker();
        }
        AppLockService.disableLockSuppression('image-picker');
      }, 300);
    }
  };

  const handleSaveProfile = async () => {
    if (!isProfileEditable || profileIsLoading) return;

    const normalizedUsername = usernameInput.trim().toLowerCase();
    const trimmedDisplayName = displayNameInput.trim();

    const usernameChanged = normalizedUsername !== networkUsername;
    const displayNameChanged = trimmedDisplayName !== networkDisplayName;
    const avatarChanged = localAvatarUri !== networkAvatarUri;

    if (!usernameChanged && !displayNameChanged && !avatarChanged) {
      showToast('No changes to save', 'success');
      return;
    }

    if (normalizedUsername.includes(' ')) {
      showToast('Username cannot contain spaces', 'error');
      return;
    }

    if (normalizedUsername && !/^[a-z0-9._-]+$/.test(normalizedUsername)) {
      showToast(
        'Username can only contain lowercase letters, numbers, dots, underscores, and hyphens',
        'error'
      );
      return;
    }

    setProfileIsLoading(true);
    try {
      if (localAvatarUri !== avatarUri) {
        await setAvatarUri(localAvatarUri);
      }

      await setProfile(
        normalizedUsername || username || '',
        trimmedDisplayName,
        localAvatarUri || undefined
      );

      setUsernameInput(normalizedUsername || username || '');
      setDisplayNameInput(trimmedDisplayName);
      savedSuccessfullyRef.current = true;
      showToast('Updated profile', 'success');
    } catch (error) {
      console.error('Error saving profile:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to save profile';
      showToast(errorMessage, 'error');

      setUsernameInput(networkUsername);
      setDisplayNameInput(networkDisplayName);
      const avatarUriChanged = networkAvatarUri !== previousAvatarUriRef.current;
      if (avatarUriChanged) {
        setLocalAvatarRefreshKey(Date.now());
        previousAvatarUriRef.current = networkAvatarUri;
      }
      setLocalAvatarUri(networkAvatarUri);
    } finally {
      setProfileIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      if (moonbeamService.publicKey) {
        await fetchProfile(moonbeamService.publicKey);
        setUsernameInput(networkUsername || username || '');
        setDisplayNameInput(networkDisplayName || displayName || '');
        const avatarUriChanged = networkAvatarUri !== previousAvatarUriRef.current;
        if (avatarUriChanged) {
          setLocalAvatarRefreshKey(Date.now());
          previousAvatarUriRef.current = networkAvatarUri;
        }
        setLocalAvatarUri(networkAvatarUri);
      }
    } catch (_error) {
      // Silently handle errors
    }
    setRefreshing(false);
  };

  useEffect(() => {
    return () => {
      if (
        !savedSuccessfullyRef.current &&
        localAvatarUriRef.current !== networkAvatarUriRef.current
      ) {
        setAvatarUri(networkAvatarUriRef.current);
      }
      savedSuccessfullyRef.current = false;
    };
  }, [setAvatarUri]);

  const _renderItem = ({ item }: { item: Identity }) => (
    <TouchableOpacity style={styles.identityCard}>
      <View style={styles.identityCardContent}>
        <View style={styles.identityInfo}>
          <ThemedText style={styles.identityName}>{item.name}</ThemedText>
          <ThemedText style={styles.identityKey}>
            {item.publicKey}
          </ThemedText>
        </View>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => onManageIdentity(item)}
        >
          <Edit size={16} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ThemedView style={styles.container}>
        <ThemedView style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>
            Identities & Profile
          </ThemedText>
        </ThemedView>

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#6C4AB6']}
              tintColor={'#6C4AB6'}
              title="Pull to refresh profile"
              titleColor={'#B3A9C9'}
            />
          }
        >
          <ThemedView style={styles.section}>
            <ThemedText style={styles.sectionTitle}>
              Your Profile
            </ThemedText>
            
            <View style={styles.profileCard}>
              <TouchableOpacity
                style={[
                  styles.avatarContainer,
                  !isProfileEditable && styles.avatarContainerDisabled,
                ]}
                onPress={handleAvatarPress}
                disabled={!isProfileEditable}
              >
                <View style={styles.avatarOutline}>
                  {localAvatarUri ? (
                    <Image
                      key={localAvatarUri}
                      source={{ uri: formatAvatarUri(localAvatarUri, localAvatarRefreshKey) || '' }}
                      style={styles.avatar}
                    />
                  ) : (
                    <View style={styles.avatarPlaceholder}>
                      <User size={48} color="#FFFFFF" />
                    </View>
                  )}
                </View>
                <View style={styles.avatarEditBadge}>
                  <Pencil size={14} color="#FFFFFF" />
                </View>
              </TouchableOpacity>

              <View style={styles.formContainer}>
                <View style={styles.inputGroup}>
                  <ThemedText style={styles.inputLabel}>
                    Display Name
                  </ThemedText>
                  <TextInput
                    style={[
                      styles.textInput,
                      !isProfileEditable && styles.inputDisabled,
                    ]}
                    value={displayNameInput}
                    onChangeText={setDisplayNameInput}
                    placeholder="Your display name (optional)"
                    placeholderTextColor="#B3A9C9"
                    autoCapitalize="words"
                    autoCorrect={true}
                    editable={isProfileEditable}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <ThemedText style={styles.inputLabel}>
                    Username
                  </ThemedText>
                  <View style={styles.usernameInputWrapper}>
                    <TextInput
                      style={[
                        styles.usernameInput,
                        !isProfileEditable && styles.usernameInputDisabled,
                      ]}
                      value={usernameInput}
                      onChangeText={text => {
                        const normalizedText = text
                          .toLowerCase()
                          .replace(/[^a-z0-9._-]/g, '');
                        setUsernameInput(normalizedText);
                      }}
                      placeholder="username"
                      placeholderTextColor="#B3A9C9"
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={isProfileEditable}
                    />
                    <ThemedText style={styles.usernameSuffix}>
                      @par.app
                    </ThemedText>
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <ThemedText style={styles.inputLabel}>
                    Public Key
                  </ThemedText>
                  <View style={styles.publicKeyCard}>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={styles.publicKeyScroll}
                    >
                      <ThemedText style={styles.publicKeyText} selectable>
                        {moonbeamService.publicKey || ''}
                      </ThemedText>
                    </ScrollView>
                    <TouchableOpacity
                      onPress={() => {
                        if (moonbeamService.publicKey) {
                          Clipboard.setString(moonbeamService.publicKey);
                          showToast('Public key copied to clipboard', 'success');
                        }
                      }}
                      style={styles.copyButton}
                    >
                      <Copy size={18} color="#6C4AB6" />
                    </TouchableOpacity>
                  </View>
                </View>

                {(() => {
                  const usernameChanged = usernameInput.trim() !== networkUsername;
                  const displayNameChanged = displayNameInput.trim() !== networkDisplayName;
                  const avatarChanged = localAvatarUri !== networkAvatarUri;
                  const hasChanges = usernameChanged || displayNameChanged || avatarChanged;
                  const isDisabled = !isProfileEditable || profileIsLoading || !hasChanges;

                  return (
                    <TouchableOpacity
                      style={[
                        styles.saveButton,
                        isDisabled && styles.saveButtonDisabled,
                      ]}
                      onPress={handleSaveProfile}
                      disabled={isDisabled}
                    >
                      <ThemedText style={[
                        styles.saveButtonText,
                        isDisabled && { color: '#B3A9C9' }
                      ]}>
                        {profileIsLoading ? 'Saving...' : 'Save Changes'}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })()}
              </View>
            </View>
          </ThemedView>
        </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 24,
  },
  profileCard: {
    backgroundColor: '#2A1A3A',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#3A2A4A',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 32,
  },
  avatarOutline: {
    width: 120,
    height: 120,
    borderRadius: 60,
    padding: 4,
    backgroundColor: '#1D1128',
    borderWidth: 1,
    borderColor: '#3A2A4A',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
  },
  avatarPlaceholder: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: '#6C4AB6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarContainerDisabled: {
    opacity: 0.6,
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#6C4AB6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#2A1A3A',
  },
  formContainer: {
    width: '100%',
    gap: 24,
  },
  inputGroup: {
    gap: 10,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#B3A9C9',
    marginLeft: 4,
  },
  textInput: {
    height: 56,
    backgroundColor: '#1D1128',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#3A2A4A',
  },
  inputDisabled: {
    opacity: 0.5,
  },
  usernameInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    backgroundColor: '#1D1128',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#3A2A4A',
  },
  usernameInput: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
  },
  usernameInputDisabled: {
    opacity: 0.5,
  },
  usernameSuffix: {
    fontSize: 16,
    color: '#B3A9C9',
  },
  publicKeyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    backgroundColor: '#1D1128',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#3A2A4A',
    gap: 12,
  },
  publicKeyScroll: {
    flex: 1,
  },
  publicKeyText: {
    fontSize: 14,
    color: '#B3A9C9',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  copyButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButton: {
    height: 56,
    backgroundColor: '#6C4AB6',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonDisabled: {
    backgroundColor: '#3A2A4A',
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  identityCard: {
    backgroundColor: '#2A1A3A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#3A2A4A',
  },
  identityCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  identityInfo: {
    flex: 1,
  },
  identityName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  identityKey: {
    fontSize: 12,
    color: '#B3A9C9',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#6C4AB6',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
