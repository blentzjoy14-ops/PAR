import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useCallback, useEffect } from 'react';
import { BackHandler, Platform, ScrollView, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OnboardingHeader } from '@/components/onboarding/OnboardingHeader';
import { onboardingStyles as styles } from '@/components/onboarding/styles';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useKey } from '@/context/KeyContext';
import { SEED_ORIGIN_KEY, useOnboardingFlow } from '@/context/OnboardingFlowContext';
import { useThemeColor } from '@/hooks/useThemeColor';

export default function GenerateSeed() {
  const { setMnemonic } = useKey();
  const {
    seedPhrase,
    generateNewSeedPhrase,
    createChallengeFromSeedPhrase,
    clearSeedPhrase,
    clearVerificationChallenge,
  } = useOnboardingFlow();

  useEffect(() => {
    if (!seedPhrase) {
      generateNewSeedPhrase();
    }
  }, [seedPhrase, generateNewSeedPhrase]);

  const handleBack = useCallback(() => {
    clearVerificationChallenge();
    clearSeedPhrase();
    router.back();
  }, [clearSeedPhrase, clearVerificationChallenge]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      handleBack();
      return true;
    });
    return () => backHandler.remove();
  }, [handleBack]);

  const handleCopySeedPhrase = () => {
    if (!seedPhrase) return;
    Clipboard.setStringAsync(seedPhrase);
  };

  const handleGenerateComplete = async () => {
    if (!seedPhrase) return;

    // In development mode, skip verification and proceed directly.
    if (__DEV__) {
      try {
        await setMnemonic(seedPhrase);
        await SecureStore.setItemAsync(SEED_ORIGIN_KEY, 'generated');
      } catch (_error) {
        // Still proceed even if saving fails (legacy behavior).
      } finally {
        router.push('/(onboarding)/profile-setup');
      }
      return;
    }

    createChallengeFromSeedPhrase();
    router.push('/(onboarding)/generate/verify');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ThemedView style={styles.container}>
        <OnboardingHeader onBack={handleBack} />

        <View style={styles.stepWrapper}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={[styles.pageContainer, styles.scrollPageContainer]}>
              <ThemedText style={styles.title}>
                Your Seed Phrase
              </ThemedText>
              <ThemedText style={styles.subtitle}>
                Write down these 12 words and keep them safe
              </ThemedText>

              <View style={styles.seedContainer}>
                {seedPhrase && seedPhrase.split(' ').map((word: string, index: number) => (
                  <View
                    key={`word-${index}-${word}`}
                    style={styles.wordContainer}
                  >
                    <ThemedText
                      testID={`word-${index + 1}`}
                      style={styles.wordText}
                      selectable={true}
                    >
                      {index + 1}. {word}
                    </ThemedText>
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={[styles.footer, styles.footerStack]}>
            <TouchableOpacity
              style={[
                styles.button,
                {
                  backgroundColor: 'transparent',
                  borderWidth: 1,
                  borderColor: '#3A2A4A',
                },
              ]}
              onPress={handleCopySeedPhrase}
            >
              <ThemedText style={[styles.buttonText, { color: '#B3A9C9' }]}>
                Copy to Clipboard
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, { backgroundColor: '#6C4AB6' }]}
              onPress={handleGenerateComplete}
            >
              <ThemedText style={styles.buttonText}>
                I&apos;ve Written It Down
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}
