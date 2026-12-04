import { Route, Routes } from "react-router";

import AppFooter from "./AppFooter";
import AppHeader from "./AppHeader";
import About from "../routes/About";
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
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <AppFooter />
    </div>
  );
}

export default App;
