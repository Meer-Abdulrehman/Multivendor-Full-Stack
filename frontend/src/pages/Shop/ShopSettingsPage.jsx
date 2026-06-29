import React from "react";
import DashboardHeader from "../../Components/Shop/Layout/DashboardHeader";
import ShopSettings from "../../Components/Shop/ShopSettings";
import DashboardSidebar from "../../Components/Shop/Layout/DashboardSidebar";

const ShopSettingsPage = () => {
  return (
    <div>
      <DashboardHeader />
      <div className="flex items-start justify-between w-full">
        <div className="800px:w-[330px] w-[80px]">
          <DashboardSidebar active={11} />
        </div>
        <ShopSettings />
      </div>
    </div>
  );
};

export default ShopSettingsPage;
