import React from "react";
import DashboardHeader from "../../Components/Shop/Layout/DashboardHeader";
import DashboardSidebar from "../../Components/Shop/Layout/DashboardSidebar";
import CreateProduct from "../../Components/Products/CreateProduct";

function ShopCreateProduct() {
  return (
    <div>
      <DashboardHeader />
      <div className="flex items-center justify-between w-full">
        <div className="w-[80px] 800px:w-[330px]">
          <DashboardSidebar active={4} />
        </div>
        <div className="w-full justify-center flex">
          <CreateProduct />
        </div>
      </div>
    </div>
  );
}

export default ShopCreateProduct;
