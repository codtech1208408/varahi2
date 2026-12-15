import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, isSupported } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: 'AIzaSyDoeJWJG03w5Pr2Dz6SICdyZHXO2__4mQA',
  authDomain: 'vaarahi-d9f7e.firebaseapp.com',
  projectId: 'vaarahi-d9f7e',
  storageBucket: 'vaarahi-d9f7e.firebasestorage.app',
  messagingSenderId: '810164020437',
  appId: '1:810164020437:web:92093f5a64466bd7816e5c',
};

const VAPID_KEY =
  'BPco2YpNZw8LFpdiX_05bdkPbRMourimHS4n28Y5RLHUtP4OclKeluNoJToGn0DJfInYeO6jFiTVKAZYqcZ5hC4';

export async function requestRiderFcmToken(): Promise<string | null> {
  try {
    const supported = await isSupported();
    if (!supported || !('Notification' in window) || !('serviceWorker' in navigator)) {
      return null;
    }
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return null;

    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
    const messaging = getMessaging(app);
    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration,
    });
    return token || null;
  } catch {
    return null;
  }
}
