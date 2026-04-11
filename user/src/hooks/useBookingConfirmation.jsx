import { format, parse, set, formatISO, addHours, parseISO } from "date-fns";
import toast from "react-hot-toast";
import axiosInstance from "./useAxiosInstance";
import { createOrder, handlePayment } from "../config/razorpay";
import calculatePrice from "../utils/calculatePrice";
import "https://checkout.razorpay.com/v1/checkout.js";
import { useNavigate } from "react-router-dom";

const useBookingConfirmation = (
  id,
  selectedDate,
  selectedStartTime,
  selectedEndTime,
  duration,
  pricePerHour,
  setLoading,
  pricing
) => {
  const navigate = useNavigate();
  const confirmReservation = async () => {
    const selectedTurfDate = format(selectedDate, "yyyy-MM-dd");
    const parsedStartTime = parse(selectedStartTime, "hh:mm a", new Date());

    const combinedStartDateTime = set(parseISO(selectedTurfDate), {
      hours: parsedStartTime.getHours(),
      minutes: parsedStartTime.getMinutes(),
      seconds: 0,
      milliseconds: 0,
    });

    const parsedEndTime = parse(selectedEndTime, "hh:mm a", new Date());
    const combinedEndDateTime = set(parseISO(selectedTurfDate), {
      hours: parsedEndTime.getHours(),
      minutes: parsedEndTime.getMinutes(),
      seconds: 0,
      milliseconds: 0,
    });

    const startTimeISO = formatISO(combinedStartDateTime);
    const endTimeISO = formatISO(combinedEndDateTime);

    console.log("pricePerHour:", pricePerHour, "duration:", duration);
    console.log("pricing structure:", pricing);

    if (!duration || duration <= 0) {
      toast.error("Invalid duration.");
      return;
    }

    // Calculate price using the new pricing structure if available
    let totalPrice;
    if (pricing && pricing.weekdayMorning && pricing.weekdayEvening) {
      totalPrice = calculatePrice(combinedStartDateTime, combinedEndDateTime, pricing);
      console.log("totalPrice (calculated from pricing structure):", totalPrice);
    } else {
      // Fallback to pricePerHour if pricing structure is not available
      if (!pricePerHour || pricePerHour <= 0) {
        toast.error("Invalid price per hour. Please contact support.");
        return;
      }
      totalPrice = pricePerHour * duration;
      console.log("totalPrice (calculated from pricePerHour):", totalPrice);
    }

    if (isNaN(totalPrice) || totalPrice <= 0) {
      toast.error("Invalid total price.");
      return;
    }

    try {
      setLoading(true);

      const order = await createOrder(totalPrice);
      setLoading(false);

      const razorpayResponse = await handlePayment(order.order, order.user);
      setLoading(true);
      const bookingData = {
        id,
        duration,
        startTime: startTimeISO,
        endTime: endTimeISO,
        totalPrice: totalPrice,
        selectedTurfDate,
        paymentId: razorpayResponse.razorpay_payment_id,
        orderId: razorpayResponse.razorpay_order_id,
        razorpay_signature: razorpayResponse.razorpay_signature,
      };

      const response = await axiosInstance.post(
        "/api/user/booking/verify-payment",
        bookingData
      );
      const result = await response.data;
      toast.success(result.message);
      navigate("/auth/booking-history");
    } catch (err) {
      if (err.response) {
        toast.error(err.response?.data?.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    confirmReservation,
  };
};

export default useBookingConfirmation;
