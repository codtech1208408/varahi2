/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyDoeJWJG03w5Pr2Dz6SICdyZHXO2__4mQA',
  authDomain: 'vaarahi-d9f7e.firebaseapp.com',
  projectId: 'vaarahi-d9f7e',
  storageBucket: 'vaarahi-d9f7e.firebasestorage.app',
  messagingSenderId: '810164020437',
  appId: '1:810164020437:web:92093f5a64466bd7816e5c',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload?.notification?.title || 'New Order Alert!';
  const options = {
    body: payload?.notification?.body || 'Dear Rider, you have received an order',
    icon: '/varahi-logo.png',
    badge: '/varahi-logo.png',
    vibrate: [300, 100, 300, 100, 300],
    requireInteraction: true,
    data: payload?.data || {},
  };
  self.registration.showNotification(title, options);
});
