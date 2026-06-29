import React from "react";
import Header from "../Components/Layout/Header";
import Footer from "../Components/Route/Footer";
import CheckoutSteps from "../Components/CheckOut/CheckoutSteps";
import Payment from "../Components/Payment/Payment";

const PaymentPage = () => {
  return (
    <div className="w-full min-h-screen bg-[#f6f9fc]">
      <Header />
      <br />
      <br />
      <CheckoutSteps active={2} />
      <Payment />
      <br />
      <br />
      <Footer />
    </div>
  );
};

export default PaymentPage;
