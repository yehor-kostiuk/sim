import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "./routes/router-provider";
import { Navigate } from "react-router-dom";

import { AppRoute } from "./enums/app-route";
import { Layout } from "./components/layout/Layout";
import { StartPage } from "./pages/start/StartPage";
import { GamePage } from "./pages/game/GamePage";
import { AnalyticsPage } from "./pages/analytics/AnalyticsPage";

import "./assets/css/styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider
      routes={[
        {
          element: <Layout />,
          children: [
            {
              path: AppRoute.ROOT,
              element: <StartPage />,
            },
            {
              path: AppRoute.GAME,
              element: <GamePage />,
            },
            {
              path: AppRoute.ANALYTICS,
              element: <AnalyticsPage />,
            },
            {
              path: "*",
              element: <Navigate to={AppRoute.ROOT} replace />,
            },
          ],
        },
      ]}
    />
  </StrictMode>,
);
