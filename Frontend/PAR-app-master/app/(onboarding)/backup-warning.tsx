import { router } from 'expo-router';
import { AlertTriangle, CheckCircle } from 'lucide-react-native';
import { ScrollView, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OnboardingHeader } from '@/components/onboarding/OnboardingHeader';
import { onboardingStyles as styles } from '@/components/onboarding/styles';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useThemeColor } from '@/hooks/useThemeColor';

export default function BackupWarning() {
  const { width, height } = useWindowDimensions();
  const shortestSide = Math.min(width, height);
  const isSmallDevice = shortestSide <= 375;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ThemedView style={styles.container}>
        <OnboardingHeader onBack={() => router.back()} />

        <View style={styles.stepWrapper}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.pageContainer, styles.scrollPageContainer]}>
              <View style={styles.warningIconContainer}>
                <AlertTriangle size={isSmallDevice ? 48 : 64} color="#B8A1E3" />
              </View>

              <ThemedText style={styles.warningTitle}>
                Important Security Notice
              </ThemedText>

              <View style={styles.warningCard}>
                <ThemedText
                  style={[styles.warningCardTitle, isSmallDevice && styles.warningCardTitleSmall]}
                >
                  Your seed phrase is your master key
                </ThemedText>
                <ThemedText style={[styles.warningText, isSmallDevice && styles.warningTextSmall]}>
                  PAR generates a unique 12-word seed phrase that gives you complete control over
                  your digital identity and authentication.
                </ThemedText>
              </View>

              <View style={styles.warningPointsContainer}>
                <View style={styles.warningPoint}>
                  <CheckCircle size={20} color="#6C4AB6" />
                  <ThemedText style={styles.warningPointText}>
                    <ThemedText style={{ fontWeight: '600', color: '#FFFFFF' }}>Write it down</ThemedText> on paper and store
                    it safely
                  </ThemedText>
                </View>

                <View style={styles.warningPoint}>
                  <CheckCircle size={20} color="#6C4AB6" />
                  <ThemedText style={styles.warningPointText}>
                    <ThemedText style={{ fontWeight: '600', color: '#FFFFFF' }}>Never share it</ThemedText> with anyone - not
                    even PAR Support
                  </ThemedText>
                </View>

                <View style={styles.warningPoint}>
                  <CheckCircle size={20} color="#6C4AB6" />
                  <ThemedText style={styles.warningPointText}>
                    <ThemedText style={{ fontWeight: '600', color: '#FFFFFF' }}>Keep multiple copies</ThemedText> in secure,
                    separate locations
                  </ThemedText>
                </View>

                <View style={styles.warningPoint}>
                  <AlertTriangle size={20} color="#B8A1E3" />
                  <ThemedText style={styles.warningPointText}>
                    <ThemedText style={{ fontWeight: '600', color: '#FFFFFF' }}>If you lose it, you lose access</ThemedText>{' '}
                    - we cannot recover it
                  </ThemedText>
                </View>
              </View>
            </View>
          </ScrollView>

          <View style={[styles.footer, styles.footerStack]}>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: '#6C4AB6' }]}
              onPress={() => router.push('/(onboarding)/choice')}
            >
              <ThemedText style={styles.buttonText}>
                I Understand
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}
