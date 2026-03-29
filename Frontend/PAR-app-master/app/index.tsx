import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useOnboarding } from '@/context/OnboardingContext';

export default function Index() {
  const { isOnboardingComplete, isLoading } = useOnboarding();

  // Show loading while checking for deeplink or onboarding state
  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#1D1128',
        }}
      >
        <ActivityIndicator size="large" color="#6C4AB6" />
      </View>
    );
  }

  // Simple navigation decision based on onboarding completion
  return <Redirect href={isOnboardingComplete ? '/(tabs)' : '/(onboarding)/welcome'} />;
}
