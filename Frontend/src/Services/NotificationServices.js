
import { ApiCall } from "../Api/ApiCall";

export const getNotifications = async () => {
  const response = await ApiCall.get("/notifications");
  return response.data;
};

export const markNotificationRead = async (notificationId) => {
  const response = await ApiCall.patch(
    `/notifications/${notificationId}/read`
  );

  return response.data;
};

export const markAllNotificationsRead = async () => {
  const response = await ApiCall.patch("/notifications/read-all");

  return response.data;
};
