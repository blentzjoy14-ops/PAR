import { MoonbeamConnectMethod } from '@/utils/mockNative';

export function getMethodString(method: MoonbeamConnectMethod): string {
  switch (method) {
    case MoonbeamConnectMethod.Connect:
      return 'connect';
    case MoonbeamConnectMethod.SignEvent:
      return 'sign_event';
    case MoonbeamConnectMethod.Ping:
      return 'ping';
    case MoonbeamConnectMethod.GetPublicKey:
      return 'get_public_key';
    case MoonbeamConnectMethod.Nip04Encrypt:
      return 'nip04_encrypt';
    case MoonbeamConnectMethod.Nip04Decrypt:
      return 'nip04_decrypt';
    case MoonbeamConnectMethod.Nip44Encrypt:
      return 'nip44_encrypt';
    case MoonbeamConnectMethod.Nip44Decrypt:
      return 'nip44_decrypt';
  }
}
