import { useState } from "react";
import toast from "react-hot-toast";
import { createPaymentOrder, verifyPayment } from "../../api/paymentGatewayApi";
import { useAuth } from "../../context/AuthContext";

export default function RazorpayCheckout({ memberId, planId, amount, onSuccess, onError }) {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  async function handlePayment() {
    setLoading(true);
    try {
      const orderRes = await createPaymentOrder({
        memberId,
        planId,
        amount: Math.round(Number(amount) * 100),
        currency: "INR",
      });

      const { orderId, amount: orderAmount, currency, keyId } = orderRes.data;

      const options = {
        key: keyId,
        amount: orderAmount,
        currency: currency || "INR",
        name: "FitFlow Gym",
        description: "Membership Payment",
        order_id: orderId,
        prefill: {
          name: user?.firstName ? `${user.firstName} ${user.lastName}` : "",
          email: user?.email || "",
        },
        theme: { color: "#6366f1" },
        handler: async function (response) {
          try {
            const verifyRes = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            toast.success("Payment verified successfully!");
            if (onSuccess) onSuccess(verifyRes.data);
          } catch (err) {
            toast.error(err.message || "Payment verification failed");
            if (onError) onError(err);
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            toast("Payment cancelled", { icon: "ℹ️" });
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      toast.error(err.message || "Failed to initialize payment");
      if (onError) onError(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handlePayment}
      disabled={loading}
      className="btn btn-primary w-full"
    >
      {loading ? (
        <span className="loading loading-spinner loading-xs" />
      ) : (
        "Pay Now"
      )}
    </button>
  );
}
