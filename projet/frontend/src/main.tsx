import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import LoginPage from "./page/LoginPage.tsx";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute.tsx";

import App from './App.tsx'
import HomePageLayout from "./components/Layout/HomePageLayout.tsx";
import MainLayout from "./components/Layout/MainLayout.tsx";

import './stylesheet/main.scss';
import { Provider } from "react-redux";
import { store } from "./redux/store.ts";

const router = createBrowserRouter([
  {
    path: "/",

    element: <App />,
    children: [
      {
        path: "",
        element: <HomePageLayout />,
      },
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        path: "/products",
        element: (
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<Provider store={store}>
			<RouterProvider router={router} />
		</Provider>
	</StrictMode>,
)
