import { Link, Outlet } from "react-router-dom";
import { AppRoute } from "../../enums/app-route";

import styles from "./styles.module.css";

export function Layout() {
  return (
    <div className={styles["layout"]}>
      <header className={styles["layout-header"]}>
        <Link to={AppRoute.ROOT}>
          <strong>Startup Simulator v1.0.0</strong>
        </Link>
        <span className={styles["layout-subtitle"]}>In-Memory MVP</span>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
