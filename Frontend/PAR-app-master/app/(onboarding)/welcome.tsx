import { router } from 'expo-router';
import { Shield, Zap } from 'lucide-react-native';
import { Image, ScrollView, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { onboardingLogo } from '@/components/onboarding/assets';
import { onboardingStyles as styles } from '@/components/onboarding/styles';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useOnboardingFlow } from '@/context/OnboardingFlowContext';
import { useThemeColor } from '@/hooks/useThemeColor';

export default function Welcome() {
  const { setOnboardingPath } = useOnboardingFlow();

  const handleGetStarted = () => {
    setOnboardingPath('simple');
    router.push('/(onboarding)/simple-setup');
  };

  const handleAdvanced = () => {
    setOnboardingPath('advanced');
    router.push('/(onboarding)/backup-warning');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ThemedView style={styles.container}>
        <View style={styles.logoContainer}>
          <Image source={onboardingLogo} style={styles.logo} resizeMode="contain" />
        </View>

        <View style={styles.stepWrapper}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.pageContainer, styles.scrollPageContainer]}>
              <ThemedText style={styles.mainTitle}>
                Welcome to PAR
              </ThemedText>
              <ThemedText style={styles.subtitle}>Your sovereign digital identity app</ThemedText>

              <View style={styles.featureContainer}>
                <View style={styles.featureCard}>
                  <Shield size={28} color="#6C4AB6" />
                  <ThemedText style={styles.featureTitle}>
                    Self-Sovereign Identity
                  </ThemedText>
                  <ThemedText style={styles.featureDescription}>
                    Own and control your digital identity without relying on centralized services
                  </ThemedText>
                </View>

                <View style={styles.featureCard}>
                  <Zap size={28} color="#6C4AB6" />
                  <ThemedText style={styles.featureTitle}>
                    Wallet Integration
                  </ThemedText>
                  <ThemedText style={styles.featureDescription}>
                    Connect and interact with Lightning wallets through Moonbeam Wallet Connect
                  </ThemedText>
                </View>
              </View>
            </View>
          </ScrollView>

          <View style={[styles.footer, styles.footerStack]}>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: '#6C4AB6' }]}
              onPress={handleGetStarted}
            >
              <ThemedText style={styles.buttonText}>
                Get Started
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                {
                  backgroundColor: 'transparent',
                  borderWidth: 1,
                  borderColor: '#3A2A4A',
                },
              ]}
              onPress={handleAdvanced}
            >
              <ThemedText style={[styles.buttonText, { color: '#B3A9C9' }]}>
                Advanced
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}
