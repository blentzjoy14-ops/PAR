// Demo keys for testing and demonstration purposes
// These keys are pre-generated and allow immediate app access without onboarding

export const DEMO_MNEMONIC =
  'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

// Demo nsec key (derived from the demo mnemonic)
export const DEMO_NSEC =
  'nsec1q8x7vq8j8z3z3z3z3z3z3z3z3z3z3z3z3z3z3z3z3z3z3z3z3z3z3z3';

// Demo public key (hex format)
export const DEMO_PUBKEY_HEX =
  '0000000000000000000000000000000000000000000000000000000000000001';

// Demo wallet URL (for NWC - Moonbeam Wallet Connect)
export const DEMO_WALLET_URL =
  'moonbeam+walletconnect://0000000000000000000000000000000000000000000000000000000000000001?relay=wss://relay.damus.io&secret=0000000000000000000000000000000000000000000000000000000000000001';

// Demo profile data
export const DEMO_PROFILE = {
  name: 'par_demo',
  displayName: 'PAR Demo User',
  nip05: 'demo@par.app',
  picture: 'https://robohash.org/par-demo.png',
};

// Flag to enable demo mode - automatically set to true for this build
export const IS_DEMO_MODE = true;

/**
 * Get demo mnemonic - returns demo key if in demo mode
 */
export function getDemoMnemonic(): string | null {
  return IS_DEMO_MODE ? DEMO_MNEMONIC : null;
}

/**
 * Get demo nsec - returns demo key if in demo mode
 */
export function getDemoNsec(): string | null {
  return IS_DEMO_MODE ? DEMO_NSEC : null;
}

/**
 * Get demo wallet URL - returns demo URL if in demo mode
 */
export function getDemoWalletUrl(): string {
  return IS_DEMO_MODE ? DEMO_WALLET_URL : '';
}
