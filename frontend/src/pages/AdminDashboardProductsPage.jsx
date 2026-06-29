import React from "react";
import AdminHeader from "../Components/Layout/AdminHeader";
import AdminSidebar from "../Components/Admin/Layout/AdminSidebar";
import AllProducts from "../Components/Admin/AllProducts.jsx";
const AdminDashboardProductsPage = () => {
  return (
    <div>
      <AdminHeader />
      <div className="w-full flex">
        <div className="800px:w-[330px] w-[80px]">
          <AdminSidebar active={5} />
        </div>
        <AllProducts />
      </div>
    </div>
  );
};

export default AdminDashboardProductsPage;
