import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "@/pages/Login";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import CustomerSearch from "@/pages/CustomerSearch";
import CustomerDetail from "@/pages/CustomerDetail";
import OrderDetail from "@/pages/OrderDetail";
import RefundCalculate from "@/pages/RefundCalculate";
import RefundScripts from "@/pages/RefundScripts";
import RefundSign from "@/pages/RefundSign";
import ApprovalList from "@/pages/ApprovalList";
import ApprovalDetail from "@/pages/ApprovalDetail";
import Progress from "@/pages/Progress";
import { useStore } from "@/store/useStore";

function AuthGuard({ children }: { children: React.ReactNode }) {
  const currentUser = useStore(s => s.currentUser);
  if (!currentUser) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <AuthGuard>
              <Layout />
            </AuthGuard>
          }
        >
          <Route path="/" element={<Home />} />
          <Route path="/customer/search" element={<CustomerSearch />} />
          <Route path="/customer/:customerId" element={<CustomerDetail />} />
          <Route path="/order/:orderId" element={<OrderDetail />} />
          <Route path="/refund/calculate/:orderId" element={<RefundCalculate />} />
          <Route path="/refund/scripts/:refundId" element={<RefundScripts />} />
          <Route path="/refund/sign/:refundId" element={<RefundSign />} />
          <Route path="/approval" element={<ApprovalList />} />
          <Route path="/approval/:approvalId" element={<ApprovalDetail />} />
          <Route path="/progress" element={<Progress />} />
        </Route>
      </Routes>
    </Router>
  );
}
