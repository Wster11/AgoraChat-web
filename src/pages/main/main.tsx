import { useContext, useEffect, FC, useRef, useState } from "react";
import { observer } from "mobx-react-lite";
import toast from "react-hot-toast";
import { Icon, RootContext } from "agora-chat-uikit";
import "agora-chat-uikit/style.css";
import "./main.scss";
import agoraChatLogo from "../../assets/agoraChatLogo.png";
import NavigationBar from "../../components/navigationBar/navigationBar";
import ChatContainer from "../chatContainer/chatContainer";
import Contacts from "../contacts/contacts";
import Settings from "../settings/settings";
import { useAppSelector, useAppDispatch } from "../../hooks";
import { useNavigate } from "react-router-dom";
import i18n from "../../i18n";
import { loginWithToken, setLoggedIn } from "../../store/loginSlice";

const ChatApp: FC<any> = () => {
  const dispatch = useAppDispatch();
  const { client } = useContext(RootContext);
  const loggedIn = useAppSelector((state) => state.login.loggedIn);
  const dark = useAppSelector((state) => state.appConfig.dark);
  const navigate = useNavigate();
  const [isRestoringSession, setIsRestoringSession] = useState(
    () => !loggedIn && !!sessionStorage.getItem("webImAuth"),
  );
  const restoreAttempt = useRef<{ client: typeof client; promise: Promise<void> }>();

  useEffect(() => {
    if (!isRestoringSession) return;

    const restoreSession = async () => {
      const session = JSON.parse(sessionStorage.getItem("webImAuth") ?? "null");
      if (!session?.userId || !session.chatToken) {
        throw new Error("Saved chat session has no user ID or token");
      }
      const { userId, chatToken, agoraUid } = session;
      dispatch(loginWithToken({ userId, chatToken, agoraUid }));
      await client.login({ userId, token: chatToken });
    };

    if (restoreAttempt.current?.client !== client) {
      restoreAttempt.current = { client, promise: restoreSession() };
    }
    let active = true;
    restoreAttempt.current.promise
      .catch((error: unknown) => {
        if (!active) return;
        console.error("login failed", error);
        sessionStorage.removeItem("webImAuth");
        dispatch(setLoggedIn(false));
        toast.error(i18n.t("Login failed, please try again"));
      })
      .finally(() => {
        if (active) setIsRestoringSession(false);
      });

    return () => {
      active = false;
    };
  }, [client, dispatch, isRestoringSession]);

  useEffect(() => {
    if (!isRestoringSession && !loggedIn && !sessionStorage.getItem("webImAuth")) {
      navigate("/login", { replace: true });
    }
  }, [isRestoringSession, loggedIn, navigate]);

  const navRef = useRef<any>(null);
  const chatContainerRef = useRef<any>(null);

  if (isRestoringSession) {
    return (
      <main
        className={`main-session-loading${dark ? " main-session-loading-dark" : ""}`}
      >
        <div className="main-session-loading-content">
          <img src={agoraChatLogo} width={72} height={72} alt="" />
          <h1>Agora Chat</h1>
          <div className="main-session-loading-status" role="status">
            <span>{i18n.t("loading")}</span>
            <span className="main-session-loading-track" aria-hidden="true" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="main-container">
      <NavigationBar
        ref={navRef}
        tabs={[
          {
            title: "Message",
            icon: <Icon type="BUBBLE_FILL" width={28} height={28}></Icon>,
            content: <ChatContainer ref={chatContainerRef} />,
            unmountOnExit: false, // Ensure the audio/video call window remains visible when switching.
          },
          {
            title: "Contacts",
            icon: (
              <Icon type="PERSON_DOUBLE_FILL" width={28} height={28}></Icon>
            ),
            content: (
              <Contacts
                onMessageClick={() => {
                  navRef.current?.changeTab(0);
                }}
                onAudioCall={() => {
                  navRef.current?.changeTab(0);
                  chatContainerRef.current?.startAudioCall();
                }}
                onVideoCall={() => {
                  navRef.current?.changeTab(0);
                  chatContainerRef.current?.startVideoCall();
                }}
              />
            ),
            unmountOnExit: true,
          },
          {
            title: "Settings",
            icon: <Icon type="HAMBURGER" width={28} height={28}></Icon>,
            content: <Settings></Settings>,
            unmountOnExit: true,
          },
        ]}
      ></NavigationBar>
    </div>
  );
};

export default observer(ChatApp);
