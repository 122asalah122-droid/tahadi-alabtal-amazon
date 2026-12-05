export function initFirebaseAnalyticsIfOnline(): void {
  // No external analytics needed in Amazon Appstore privacy-first edition
}

export async function checkFirebaseConnectivity(_timeoutMs = 3000): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  return true;
}
