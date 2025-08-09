import * as Crypto from 'expo-crypto';

/**
 * Crypto utilities for React Native using expo-crypto
 * Note: HMAC-SHA512 is not directly supported in expo-crypto
 * Webhook signature verification should be done on the backend
 */

// Generate a random UUID
export const generateUUID = async (): Promise<string> => {
  return Crypto.randomUUID();
};

// Generate random bytes
export const generateRandomBytes = async (byteCount: number): Promise<string> => {
  const randomBytes = await Crypto.getRandomBytesAsync(byteCount);
  return Buffer.from(randomBytes).toString('hex');
};

// Create SHA256 hash (supported by expo-crypto)
export const createSHA256Hash = async (data: string): Promise<string> => {
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    data
  );
  return hash;
};

// Create SHA512 hash (supported by expo-crypto)
export const createSHA512Hash = async (data: string): Promise<string> => {
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA512,
    data
  );
  return hash;
};

// Generate a secure random string for order IDs
export const generateSecureOrderId = async (prefix: string = 'order'): Promise<string> => {
  const timestamp = Date.now();
  const randomPart = await generateRandomBytes(8);
  return `${prefix}_${timestamp}_${randomPart}`;
};

// Note: HMAC operations are not supported in expo-crypto
// For HMAC-SHA512 (required by NOWPayments), you need to:
// 1. Send the webhook to your backend
// 2. Verify the signature on the backend using Node.js crypto
// 3. Return the verification result to the app

export const webhookSignatureNote = `
IMPORTANT: Webhook signature verification using HMAC-SHA512 
must be done on your backend server, not in the React Native app.

The backend webhook server (backend/webhook-server.js) handles this correctly.
The React Native app should only display payment status, not verify signatures.
`;