import { StyleSheet } from 'react-native';

// Shared onboarding styles, extracted from the legacy single-screen onboarding.
export const onboardingStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1D1128',
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  scrollContent: {
    flexGrow: 1,
  },
  centeredScrollContent: {
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  logo: {
    width: '60%',
    height: 60,
  },
  pageContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  scrollPageContainer: {
    justifyContent: 'flex-start',
    paddingTop: 16,
  },
  stepWrapper: {
    flex: 1,
    width: '100%',
  },
  footer: {
    width: '100%',
    paddingTop: 16,
    paddingBottom: 40,
  },
  footerStack: {
    gap: 16,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
    color: '#FFFFFF',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 16,
    textAlign: 'center',
    color: '#B3A9C9',
  },
  // Feature Cards
  featureContainer: {
    width: '100%',
    marginBottom: 32,
    gap: 16,
  },
  featureCard: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#2A1A3A',
    borderWidth: 1,
    borderColor: '#3A2A4A',
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    color: '#FFFFFF',
  },
  featureDescription: {
    fontSize: 14,
    textAlign: 'center',
    color: '#B3A9C9',
    lineHeight: 20,
  },
  // Warning Step
  warningIconContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  warningTitle: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 24,
    textAlign: 'center',
    color: '#B8A1E3',
  },
  warningCard: {
    width: '100%',
    padding: 20,
    borderRadius: 16,
    marginBottom: 32,
    backgroundColor: '#2A1A3A',
    borderWidth: 1,
    borderColor: '#3A2A4A',
  },
  warningCardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
    color: '#FFFFFF',
  },
  warningCardTitleSmall: {
    fontSize: 16,
  },
  warningText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    color: '#B3A9C9',
  },
  warningTextSmall: {
    fontSize: 14,
    lineHeight: 20,
  },
  warningPointsContainer: {
    width: '100%',
    marginBottom: 40,
    gap: 16,
  },
  warningPoint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  warningPointText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: '#B3A9C9',
  },
  // Choice Step
  choiceButton: {
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    gap: 12,
    width: '100%',
    backgroundColor: '#2A1A3A',
    borderWidth: 1,
    borderColor: '#3A2A4A',
  },
  choiceButtonTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    color: '#FFFFFF',
  },
  choiceButtonDescription: {
    fontSize: 14,
    textAlign: 'center',
    color: '#B3A9C9',
    lineHeight: 20,
  },
  // Buttons
  buttonGroup: {
    width: '100%',
    gap: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
    borderRadius: 12,
    width: '100%',
  },
  buttonText: {
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '600',
    color: '#FFFFFF',
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
    fontWeight: '600',
    color: '#dc3545',
  },
  buttonIcon: {
    marginLeft: 8,
  },
  finishButton: {
    marginTop: 16,
  },
  copyButton: {
    marginTop: 32,
  },
  // Seed Generation
  seedContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 24,
    width: '100%',
  },
  wordContainer: {
    width: '45%',
    padding: 14,
    margin: 6,
    borderRadius: 12,
    backgroundColor: '#2A1A3A',
    borderWidth: 1,
    borderColor: '#3A2A4A',
  },
  wordText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  // Import
  inputContainer: {
    width: '100%',
    marginBottom: 24,
  },
  input: {
    width: '100%',
    borderRadius: 12,
    padding: 16,
    minHeight: 120,
    textAlignVertical: 'top',
    fontSize: 16,
    color: '#FFFFFF',
    backgroundColor: '#2A1A3A',
    borderWidth: 1,
    borderColor: '#3A2A4A',
  },
  // Splash
  splashContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
    backgroundColor: '#1D1128',
  },
  splashLogo: {
    width: '70%',
    height: '30%',
    maxWidth: 300,
  },
  // Verification
  verificationContainer: {
    width: '100%',
    marginBottom: 24,
    alignItems: 'center',
    gap: 16,
  },
  verificationText: {
    fontSize: 16,
    marginBottom: 8,
    textAlign: 'center',
    fontWeight: '600',
    color: '#FFFFFF',
  },
  verificationInput: {
    width: '100%',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 12,
    color: '#FFFFFF',
    backgroundColor: '#2A1A3A',
    borderWidth: 1,
    borderColor: '#3A2A4A',
  },
  pinIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    backgroundColor: '#2A1A3A',
  },
  pinSetupFull: {
    justifyContent: 'center',
    backgroundColor: '#1D1128',
  },
  pinSetupContent: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  pinKeypadContainer: {
    width: '100%',
    marginTop: 16,
    alignItems: 'center',
  },
  pinErrorContainer: {
    minHeight: 48,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  pinErrorText: {
    textAlign: 'center',
    color: '#dc3545',
  },
  pinSavingText: {
    textAlign: 'center',
    marginBottom: 16,
    fontSize: 14,
    color: '#B3A9C9',
  },
  loadingSpinner: {
    marginTop: 32,
    marginBottom: 24,
  },
  // Header styles
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    position: 'relative',
    minHeight: 64,
    backgroundColor: '#1D1128',
  },
  backButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'flex-start',
    zIndex: 1,
  },
  headerText: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    position: 'absolute',
    left: 0,
    right: 0,
    color: '#FFFFFF',
  },
  headerLogoWrapper: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  headerLogo: {
    width: 40,
    height: 40,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  importPageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 40,
    gap: 32,
  },
  importTextContainer: {
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  footerCompact: {
    marginBottom: -40,
  },
});
