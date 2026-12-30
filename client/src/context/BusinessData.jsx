// The logged-in half of BusinessProvider: the business profile, and live updates.
// It loads after login, so a visitor to the website never downloads the data store.
import { useEffect, useLayoutEffect, useRef } from "react";
import { Provider } from "react-redux";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { api, getAccessToken, refreshSession } from "../api/client.js";
import { clearData, refreshData, store, useApi } from "../store/index.js";

function Data({ id, active, onChange }) {
  const { i18n } = useTranslation(), language = i18n.language;
  const { data: profile, isLoading, error, refetch } = useApi("/business/profile", undefined, { skip: !active });
  useLayoutEffect(() => { onChange({ id, profile, isLoading, error, refetch }); }, [id, profile, isLoading, error, refetch, onChange]);

  // Another person's records must not stay in memory after a new login
  const last = useRef(id);
  useEffect(() => { if (last.current && last.current !== id) clearData(); last.current = id; }, [id]);
  // Server texts (alerts, reports) are fetched again in the new language
  const first = useRef(true);
  useEffect(() => { if (first.current) first.current = false; else refreshData(); }, [language]);
  useLive(active ? id : null);
  return null;
}

export default function BusinessData(props) {
  return <Provider store={store}><Data {...props} /></Provider>;
}

// Live updates: someone else's change refreshes this screen; alerts pop up at once
function useLive(userId) {
  const { t } = useTranslation(), tr = useRef(t);
  tr.current = t;
  useEffect(() => {
    if (!userId || import.meta.env.MODE === "test") return;
    let socket, stop = false, timer, connected = false;
    const soon = () => { clearTimeout(timer); timer = setTimeout(refreshData, 350); };
    import("socket.io-client").then(({ io }) => {
      if (stop) return;
      socket = io({ path: "/api/socket", auth: (cb) => cb({ token: getAccessToken() }), reconnectionDelayMax: 15000 });
      socket.on("connect", () => { if (connected) soon(); connected = true; });
      socket.on("changed", ({ topic }) => { if (topic === "session") refreshSession().catch(() => {}); soon(); });
      socket.on("notification", async ({ severity }) => {
        soon();
        const { data } = await api.get("/notifications", { params: { limit: 1, unread: true } }).catch(() => ({ data: {} }));
        const n = data.data?.items?.[0];
        if (n) (severity === "error" ? toast.error : toast)(n.message, { id: n._id, duration: 6000 });
      });
      // The server ends a connection when its token expires; come back with the new one
      socket.on("disconnect", (reason) => { if (reason === "io server disconnect") setTimeout(() => refreshSession().then(() => socket.connect()).catch(() => {}), 1500); });
    });
    return () => { stop = true; clearTimeout(timer); socket?.close(); };
  }, [userId]);
}
