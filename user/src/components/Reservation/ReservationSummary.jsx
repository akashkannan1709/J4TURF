import { format, parse } from "date-fns";
import calculatePrice from "../../utils/calculatePrice";
import { getEndTime } from "../../utils/dateUtils";

const ReservationSummary = ({
  selectedDate,
  selectedStartTime,
  selectedEndTime,
  duration,
  pricePerHour,
  pricing,
}) => {
  // Calculate total price
  let totalPrice = 0;
  
  if (pricing && selectedStartTime && selectedEndTime) {
    try {
      // Parse times in 12-hour format (e.g., "09:00 AM")
      const startTimeObj = parse(selectedStartTime, "hh:mm a", new Date());
      const endTimeObj = parse(selectedEndTime, "hh:mm a", new Date());
      
      // Create proper date objects with selected date and parsed times
      const startDate = new Date(selectedDate);
      startDate.setHours(startTimeObj.getHours(), startTimeObj.getMinutes(), 0);
      
      const endDate = new Date(selectedDate);
      endDate.setHours(endTimeObj.getHours(), endTimeObj.getMinutes(), 0);
      
      // Calculate price using pricing structure
      totalPrice = calculatePrice(startDate, endDate, pricing);
      
      console.log("Price Calculation Debug:", {
        startTime: selectedStartTime,
        endTime: selectedEndTime,
        startDate: startDate.toString(),
        endDate: endDate.toString(),
        pricing: pricing,
        totalPrice: totalPrice
      });
    } catch (err) {
      console.error("Error calculating price:", err, { selectedStartTime, selectedEndTime, pricing });
      totalPrice = (pricePerHour || 0) * duration;
    }
  } else {
    // Fallback to simple calculation if no pricing structure
    totalPrice = (pricePerHour || 0) * duration;
  }
 
  return (
    <div className="mt-6 p-4 bg-base-200 rounded-lg">
      <h3 className="text-lg font-semibold mb-2">Your Reservation</h3>
      <p>Date: {format(selectedDate, "dd-MM-yyyy")}</p>
      <p>
        Time: {selectedStartTime} to {selectedEndTime}
      </p>
      <p>
        Duration: {duration} hour{duration > 1 ? "s" : ""}
      </p>
      <p className="font-bold text-lg">Price: ₹{totalPrice} INR</p>
    </div>
  );
};

export default ReservationSummary;
