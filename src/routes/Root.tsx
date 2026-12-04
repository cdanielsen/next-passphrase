import { ErrorBoundary } from "react-error-boundary";
import { Navigate, useLocation } from "react-router";

import PassphraseGenerator from "../components/PassphraseGenerator";
import ServerError from "../components/ServerError";
import styles from "./Root.module.css";

const Home = () => {
  const { hash } = useLocation();

  // How it works was a section here (/#how) before it moved to /about
  if (hash === "#how") return <Navigate to="/about" replace />;

  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <h1 id="hero-title" className={styles.title}>
          Random words, rolled on your device.
        </h1>
        <p className={styles.subtitle}>
          Easy to remember, hard to guess. Nothing leaves your browser unless
          you ask for a mnemonic.
        </p>
      </section>
      <PassphraseGenerator />
    </div>
  );
};

const Root = () => (
  <ErrorBoundary fallback={<ServerError />}>
    <Home />
  </ErrorBoundary>
);

export default Root;
