import React from "react";
import AdminHeader from "../Components/Layout/AdminHeader";
import AdminSidebar from "../Components/Admin/Layout/AdminSidebar";
import AllEvents from "../Components/Admin/AllEvents.jsx";

const AdminDashboardEventsPage = () => {
  return (
    <div>
      <AdminHeader />
      <div className="w-full flex">
        <div className="800px:w-[330px] w-[80px]">
          <AdminSidebar active={6} />
        </div>
        <AllEvents />
      </div>
    </div>
  );
};

export default AdminDashboardEventsPage;
