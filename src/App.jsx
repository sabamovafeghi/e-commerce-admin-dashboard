import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { PageLoader } from "./components/PageLoader";
import { Shell } from "./components/Shell";

const LoginPage = lazy(() => import("./pages/LoginPage").then((module) => ({ default: module.LoginPage })));
const UnauthorizedPage = lazy(() => import("./pages/UnauthorizedPage").then((module) => ({ default: module.UnauthorizedPage })));
const DashboardPage = lazy(() => import("./pages/DashboardPage").then((module) => ({ default: module.DashboardPage })));
const ProductsPage = lazy(() => import("./pages/ProductsPage").then((module) => ({ default: module.ProductsPage })));
const OrdersPage = lazy(() => import("./pages/OrdersPage").then((module) => ({ default: module.OrdersPage })));
const CustomersPage = lazy(() => import("./pages/CustomersPage").then((module) => ({ default: module.CustomersPage })));
const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage").then((module) => ({ default: module.AnalyticsPage })));
const InventoryPage = lazy(() => import("./pages/InventoryPage").then((module) => ({ default: module.InventoryPage })));
const DiscountsPage = lazy(() => import("./pages/DiscountsPage").then((module) => ({ default: module.DiscountsPage })));
const ReviewsPage = lazy(() => import("./pages/ReviewsPage").then((module) => ({ default: module.ReviewsPage })));
const CategoriesPage = lazy(() => import("./pages/CategoriesPage").then((module) => ({ default: module.CategoriesPage })));
const RefundsPage = lazy(() => import("./pages/RefundsPage").then((module) => ({ default: module.RefundsPage })));
const SettingsPage = lazy(() => import("./pages/SettingsPage").then((module) => ({ default: module.SettingsPage })));
const AccountingPage = lazy(() => import("./pages/AccountingPage").then((module) => ({ default: module.AccountingPage })));
const AccountingRefundReconciliationPage = lazy(() =>
  import("./pages/AccountingRefundReconciliationPage").then((module) => ({ default: module.AccountingRefundReconciliationPage })),
);
const ContentPage = lazy(() => import("./pages/ContentPage").then((module) => ({ default: module.ContentPage })));
const TeamAccessPage = lazy(() => import("./pages/TeamAccessPage").then((module) => ({ default: module.TeamAccessPage })));
const InventoryTransfersPage = lazy(() => import("./pages/InventoryTransfersPage").then((module) => ({ default: module.InventoryTransfersPage })));
const DiscountCampaignsPage = lazy(() => import("./pages/DiscountCampaignsPage").then((module) => ({ default: module.DiscountCampaignsPage })));
const RefundClaimsPage = lazy(() => import("./pages/RefundClaimsPage").then((module) => ({ default: module.RefundClaimsPage })));

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Shell />}>
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route element={<ProtectedRoute roles={["admin", "manager", "support", "seller"]} />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/customers" element={<CustomersPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />
              <Route path="/refunds" element={<RefundsPage />} />
            </Route>
            <Route element={<ProtectedRoute roles={["admin", "manager"]} />}>
              <Route path="/analytics" element={<AnalyticsPage />} />
            </Route>
            <Route element={<ProtectedRoute roles={["admin", "manager", "seller"]} />}>
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/inventory/transfers" element={<InventoryTransfersPage />} />
              <Route path="/discounts" element={<DiscountsPage />} />
              <Route path="/discounts/campaigns" element={<DiscountCampaignsPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
            </Route>
            <Route element={<ProtectedRoute roles={["admin", "support"]} />}>
              <Route path="/refunds/claims" element={<RefundClaimsPage />} />
            </Route>
            <Route element={<ProtectedRoute roles={["admin", "accountant"]} />}>
              <Route path="/accounting" element={<AccountingPage />} />
              <Route path="/accounting/refund-reconciliation" element={<AccountingRefundReconciliationPage />} />
            </Route>
            <Route element={<ProtectedRoute roles={["admin", "content"]} />}>
              <Route path="/content" element={<ContentPage />} />
            </Route>
            <Route element={<ProtectedRoute roles={["admin"]} />}>
              <Route path="/team-access" element={<TeamAccessPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
