import React from "react";
import Header from "../Components/Layout/Header";
import Footer from "../Components/Route/Footer";
import UserOrderDetails from "../Components/UserOrderDetails";

const OrderDetailPage = () => {
  return (
    <div>
      <Header />
      <UserOrderDetails />
      <Footer />
    </div>
  );
};

export default OrderDetailPage;
