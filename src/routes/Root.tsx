import { useEffect } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useLocation } from "react-router";

import HowItWorks from "../components/HowItWorks";
import PassphraseGenerator from "../components/PassphraseGenerator";
import ServerError from "../components/ServerError";
import styles from "./Root.module.css";

const Home = () => {
  const { hash } = useLocation();

  // Arriving from another page (or /about) with #how: the browser looked for
  // the section before React rendered it, so scroll once it exists
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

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
      <HowItWorks />
    </div>
  );
};

const Root = () => (
  <ErrorBoundary fallback={<ServerError />}>
    <Home />
  </ErrorBoundary>
);

export default Root;
