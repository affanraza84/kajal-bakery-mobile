import Constants from 'expo-constants';
import * as Device from 'expo-device';
import {
  AndroidImportance,
  getExpoPushTokenAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';

import { updateCustomerProfile } from '@/features/profile';

setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureOrderNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await setNotificationChannelAsync('orders', {
    name: 'Order & Delivery Updates',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
  });
}

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  await ensureOrderNotificationChannel();

  const { status: existingStatus } = await getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted' || !Device.isDevice) {
    return null;
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) {
    return null;
  }

  try {
    const token = await getExpoPushTokenAsync({ projectId });
    return token.data;
  } catch {
    return null;
  }
}

export async function syncPushTokenToBackend(token: string): Promise<void> {
  await updateCustomerProfile({
    metadata: {
      expoPushToken: token,
      pushPlatform: Platform.OS,
    },
  });
}

export async function presentLocalOrderNotification(params: {
  title: string;
  body: string;
}): Promise<void> {
  try {
    await ensureOrderNotificationChannel();
    const { status } = await getPermissionsAsync();
    if (status !== 'granted') return;

    await scheduleNotificationAsync({
      content: {
        title: params.title,
        body: params.body,
      },
      trigger: null,
    });
  } catch {
    // Non-blocking notification failure
  }
}
