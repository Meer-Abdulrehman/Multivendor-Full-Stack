import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import axios from "axios";
import { server } from "../server";

const ActivationPage = () => {
  const { activation_token: pathToken } = useParams();
  const [searchParams] = useSearchParams();
  const activation_token = pathToken || searchParams.get("token");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!activation_token) {
      setError(true);
      return;
    }

    const sendRequest = async () => {
      try {
        await axios.post(`${server}/user/activation`, {
          activation_token,
        });
      } catch (err) {
        setError(true);
      }
    };

    sendRequest();
  }, [activation_token]);

  return (
    <div className="flex items-center justify-center h-screen w-full bg-gray-100">
      <div className="bg-white p-6 rounded-lg shadow-lg text-center">
        {error ? (
          <p className="text-red-500 font-semibold text-lg">
            Your token is expired!
          </p>
        ) : (
          <p className="text-green-600 font-semibold text-lg">
            Your account has been created suceessfully!
          </p>
        )}
      </div>
    </div>
  );
};

export default ActivationPage;
