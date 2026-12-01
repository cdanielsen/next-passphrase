import styles from "./StatusPage.module.css";

export default function ServerError() {
  return (
    <section className={styles.page} aria-labelledby="server-error-title">
      <h1 id="server-error-title" className={styles.code}>
        500
      </h1>
      <p className={styles.message}>
        Something unexpected went wrong. Reload the page to try again.
      </p>
    </section>
  );
}
