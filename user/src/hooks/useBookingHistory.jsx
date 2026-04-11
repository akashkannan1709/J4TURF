import { useEffect, useState } from "react";
import axiosInstance from "./useAxiosInstance";
import toast from "react-hot-toast";
import { format, parseISO } from "date-fns";

export default function useBookingHistory() {
  
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  const formatBookingsData = (bookings) => {
    if (!Array.isArray(bookings)) return [];

    return bookings.map((booking) => {
      const formatTime = (timeString) => {
        if (!timeString) return null;
        try {
          const date = new Date(timeString);
          const hours = date.getHours();
          const minutes = date.getMinutes();
          const ampm = hours >= 12 ? 'PM' : 'AM';
          const hour12 = hours % 12 || 12;
          const minutesStr = String(minutes).padStart(2, '0');
          const hourStr = String(hour12).padStart(2, '0');
          return `${hourStr}:${minutesStr} ${ampm}`;
        } catch (err) {
          console.error("Error formatting time:", err);
          return "N/A";
        }
      };

      const startTime = booking?.timeSlot?.startTime;
      const endTime = booking?.timeSlot?.endTime;

      return {
        ...booking,
        timeSlot: {
          ...booking?.timeSlot,
          formattedStartTime: formatTime(startTime),
          formattedEndTime: formatTime(endTime),
          date: startTime ? format(parseISO(startTime), "dd MMM yyyy") : "N/A",
        },
      };
    });
  };

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(
        "/api/user/booking/get-bookings"
      );
      const result = response.data;
      const formattedBookings = formatBookingsData(result);
      setBookings(formattedBookings);
    } catch (error) {
      console.error(error, "error");
      toast.error(error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  return { bookings, loading };
}
