import React from "react";
import DashboardHeader from "../../Components/Shop/Layout/DashboardHeader";
import DashboardSidebar from "../../Components/Shop/Layout/DashboardSidebar";
import AllEvents from "../../Components/Shop/AllEvents";
function ShopAllEvents() {
  return (
    <div>
      <DashboardHeader />
      <div className="flex  justify-between w-full">
        <div className="w-[80px] 800px:w-[330px]">
          <DashboardSidebar active={5} />
        </div>
        <div className="w-full justify-center flex">
          <AllEvents />
        </div>
      </div>
    </div>
  );
}

export default ShopAllEvents;
