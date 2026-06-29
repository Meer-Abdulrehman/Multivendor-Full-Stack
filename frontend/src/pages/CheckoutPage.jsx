import React from "react";
import CheckOut from "../Components/CheckOut/CheckOut";
import CheckoutSteps from "../Components/CheckOut/CheckoutSteps";
import Header from "../Components/Layout/Header";
import Footer from "../Components/Route/Footer";

function CheckoutPage() {
  return (
    <div>
      <Header />
      <br />
      <br />
      <br />
      <CheckoutSteps active={1} />
      <CheckOut />
      <br />
      <br />
      <Footer />
    </div>
  );
}

export default CheckoutPage;
