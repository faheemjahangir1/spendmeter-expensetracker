import "@/styles/globals.css";
import { useEffect } from "react";
import { useRouter } from "next/router";
import { applyTheme, getTheme } from "@/lib/theme";
import { ToastProvider } from "@/components/Toast";

export default function App({ Component, pageProps }) {
  const router = useRouter();
  useEffect(() => {
    applyTheme(getTheme());
  }, []);
  useEffect(() => {
    function start() {
      document.documentElement.classList.add("route-loading");
    }
    function end() {
      document.documentElement.classList.remove("route-loading");
    }
    router.events.on("routeChangeStart", start);
    router.events.on("routeChangeComplete", end);
    router.events.on("routeChangeError", end);
    return () => {
      router.events.off("routeChangeStart", start);
      router.events.off("routeChangeComplete", end);
      router.events.off("routeChangeError", end);
    };
  }, [router.events]);
  return (
    <ToastProvider>
      <Component {...pageProps} />
    </ToastProvider>
  );
}
