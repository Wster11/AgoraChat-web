import { rootStore } from "agora-chat-uikit";

export function currentUserId() {
  return rootStore.client?.getCurrentUserId?.() || "";
}

export function currentAccessToken() {
  return rootStore.client?.getRestContext?.().token;
}

export function connectChat(userId: string, token: string) {
  return rootStore.client.login({ userId, token });
}
