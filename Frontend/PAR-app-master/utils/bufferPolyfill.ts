// Buffer polyfill for Expo Go compatibility
// React Native/Expo Go doesn't have Node.js Buffer by default

import { Buffer as NodeBuffer } from 'buffer';

// Export Buffer globally if it doesn't exist
if (typeof global !== 'undefined' && !global.Buffer) {
  global.Buffer = NodeBuffer;
}

// Export for direct imports
export { NodeBuffer as Buffer };

// Also export other buffer-related exports
export const BufferConstants = {
  MAX_LENGTH: (NodeBuffer as any).MAX_LENGTH || 0x7fffffff,
  MAX_STRING_LENGTH: (NodeBuffer as any).MAX_STRING_LENGTH || 0x7fffffff,
};
