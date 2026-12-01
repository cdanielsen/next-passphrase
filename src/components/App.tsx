import { Navigate, Route, Routes } from "react-router";

import AppFooter from "./AppFooter";
import AppHeader from "./AppHeader";
import Root from "../routes/Root";
import NotFound from "./NotFound";
import styles from "./App.module.css";

function App() {
  return (
    <div className={styles.app}>
      <AppHeader />
      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<Root />} />
          {/* The About page became the How it works section */}
          <Route
            path="/about"
            element={<Navigate to={{ pathname: "/", hash: "#how" }} replace />}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <AppFooter />
    </div>
  );
}

export default App;
