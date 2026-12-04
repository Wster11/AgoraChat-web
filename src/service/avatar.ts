import axios from "axios";
import { rootStore } from "agora-chat-uikit";
import { appServer } from "../config";
import { currentAccessToken, currentUserId } from "./clientSession";
export const uploadImage = (formData: FormData) => {
  axios.defaults.headers.common["Authorization"] =
    "Bearer " + currentAccessToken();
  return axios
    .post(
      `${appServer}/app/chat/user/${currentUserId()}/avatar/upload`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    )
    .then((response) => {
      return (
        rootStore.client.userInfoManager as import("agora-chat").UserInfoManager
      )
        .updateOwnInfoByAttribute("avatarUrl", response.data.avatarUrl)
        .then((res: any) => {
          return response.data.avatarUrl;
        });
    })
    .catch((error) => {
      console.error("uploadImage fail", error);
    });
};

async function sendRequest(groupId: string) {
  axios.defaults.headers.common["Authorization"] =
    "Bearer " + currentAccessToken();
  return await axios
    .get(`${appServer}/app/chat/group/${groupId}/avatarurl`)
    .then((response) => {
      return response.data.avatarUrl;
    })
    .catch(() => {
      return "";
    });
}

export const getGroupAvatar = async (groupIds: string[]) => {
  let result: { [key: string]: string } = {};
  for (let groupId of groupIds) {
    result[groupId] = await sendRequest(groupId);
  }
  return result;
};
