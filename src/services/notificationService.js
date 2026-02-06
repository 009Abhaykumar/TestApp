import messaging from "@react-native-firebase/messaging";

export async function initFCM(userId, socket) {
  const authStatus = await messaging().requestPermission();

  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (!enabled) {
    console.log("❌ Notification permission denied");
    return;
  }

  const token = await messaging().getToken();
  console.log("🔥 FCM TOKEN:", token);

  socket.emit("register-fcm", {
    userId,
    fcmToken: token,
  });
}
