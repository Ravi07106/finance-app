import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { apiFetch } from "../api/client";

export async function registerForPushNotifications() {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== "granted") return;

  const token = await Notifications.getExpoPushTokenAsync();
  const expoPushToken = token.data;
  if (!expoPushToken) return;

  await apiFetch("/api/notifications/device-token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ expoPushToken, platform: Platform.OS }),
  });
}

