import { useState, useCallback } from "react";
import api from "../api/axios";

const loadScript = (src) => {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const useRazorpay = () => {
  const [loading, setLoading] = useState(false);

  const processPayment = useCallback(async ({ amount, onSuccess, onFailure, userInfo }) => {
    setLoading(true);

    const loaded = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
    if (!loaded) {
      setLoading(false);
      onFailure?.("Razorpay SDK failed to load");
      return;
    }

    try {
      const { data } = await api.post("/payment/create-order", { amount });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency,
        name: "NovaBuy",
        description: "Order Payment",
        order_id: data.id,
        handler: async (response) => {
          try {
            const verifyRes = await api.post("/payment/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verifyRes.data.success) {
              onSuccess?.({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
            } else {
              onFailure?.("Payment verification failed");
            }
          } catch {
            onFailure?.("Payment verification failed");
          }
          setLoading(false);
        },
        prefill: {
          name: userInfo?.name || "",
          email: userInfo?.email || "",
        },
        theme: {
          color: "#6c63ff",
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            onFailure?.("Payment cancelled");
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch {
      setLoading(false);
      onFailure?.("Failed to create payment order");
    }
  }, []);

  return { processPayment, loading };
};

export default useRazorpay;
