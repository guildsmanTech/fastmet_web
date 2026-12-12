import {QueryClientProvider} from "@tanstack/react-query";
import {createBrowserRouter, Navigate, RouterProvider} from "react-router-dom";
import Home from "./pages/Home";
import RootLayout from "./layout/RootLayout";
import ErrorBoundary from "./pages/Error";
import UserRegister from "./pages/UserRegister";
import BlogPost from "./pages/blog/[slug]";
import BlogList from "./pages/blog/index";
import {queryClient} from "./lib/queryClient";
import PartnerDriver from "./pages/PartnerDriver";
import About from "./pages/About";
import DeliveryServices from "./pages/DeliveryServices";
import UserRegisterAppView from "./pages/app-view/UserRegister";
// Fleet is hidden until launch.
// import {fleetTerms} from "./components/fleet/fleetMetadata";
import PrivacyPolicyPage from "./pages/legal/PrivacyPolicy";
import TermsPage from "./pages/legal/Terms";
import PrivacyPolicyPageAppView from "./pages/app-view/legal/PrivacyPolicyApp";
import TermsPageAppView from "./pages/app-view/legal/TermsApp";
import DeleteAccountPage from "./pages/DeleteAccount";
import GetQuotePage from "./pages/GetQuote";
import SubscriptionPage from "./pages/Subscription";
import SubscriptionResultPage from "./pages/SubscriptionResult";
import SubscriptionRoute from "./components/subscription/SubscriptionRoute";

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorBoundary />,
    children: [
      {index: true, element: <Home />},
      // Fleet is hidden until launch.
      // {path: "/fleet", lazy: async () => ({Component: (await import("./pages/fleet/Fleet")).default})},
      // {path: "/fleet/register", lazy: async () => ({Component: (await import("./pages/fleet/Fleet")).default})},
      // {path: "/fleet/terms", element: <Navigate to={fleetTerms.path} replace />},
      {path: "/partner-driver", element: <PartnerDriver />},
      {path: "/delivery-services", element: <DeliveryServices />},
      {path: "/about", element: <About />},
      {path: "/user-register", element: <UserRegister />},
      {
        path: "/blog",
        children: [
          {index: true, element: <BlogList />},
          {path: ":slug", element: <BlogPost />},
        ],
      },
      {
        path: "/legal",
        children: [
          {
            path: "privacy-policy",
            children: [
              {index: true, element: <Navigate to="user" replace />},
              {path: ":type", element: <PrivacyPolicyPage />},
            ],
          },
          {
            path: "terms",
            children: [
              {index: true, element: <Navigate to="user" replace />},
              {path: ":type", element: <TermsPage />},
            ],
          },
        ],
      },
      {path: "/get-a-quote", element: <GetQuotePage />},
      {path: "/delete-account", element: <DeleteAccountPage />},
      {
        path: "/subscription",
        element: <SubscriptionRoute />,
        children: [
          {index: true, element: <SubscriptionPage />},
          {path: "result", element: <SubscriptionResultPage />},
        ],
      },
    ],
  },
  // Fleet is hidden until launch.
  // {
  //   element: <RootLayout fleetRegistrationStatus />,
  //   errorElement: <ErrorBoundary />,
  //   children: ["/fleet/verify-email", "/fleet/confirm-email", "/fleet/awaiting-approval"].map((path) => ({
  //     path,
  //     lazy: async () => ({Component: (await import("./pages/fleet/EmailVerification")).default}),
  //   })),
  // },
  // Public share-link tracking page: no site chrome, unlisted, noindex.
  // Lazy so its map + socket code stays out of the main site bundle.
  {
    path: "/track/:token",
    lazy: async () => ({Component: (await import("./pages/Track")).default}),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "app-view",
    children: [
      {path: "user-register", element: <UserRegisterAppView />},
      // Client app face scan. Lazy so the AWS liveness bundle stays out of
      // the main site.
      {
        path: "face-verification",
        lazy: async () => ({
          Component: (await import("./pages/app-view/FaceVerification"))
            .default,
        }),
        errorElement: <ErrorBoundary />,
      },
      {
        path: "legal",
        children: [
          {
            path: "privacy-policy",
            children: [
              {index: true, element: <Navigate to="user" replace />},
              {path: ":type", element: <PrivacyPolicyPageAppView />},
            ],
          },
          {
            path: "terms",
            children: [
              {index: true, element: <Navigate to="user" replace />},
              {path: ":type", element: <TermsPageAppView />},
            ],
          },
        ],
      },
    ],
  },
]);

function App() {
  return (
    // Provides the React Query cache to every component in the tree
    <QueryClientProvider client={queryClient}>
      {/* Renders whichever route matches the current URL */}
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

export default App;
