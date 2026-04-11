import { useParams } from "react-router-dom";
import useDateSelection from "./useDateSelection";
import useTimeSelection from "./useTimeSelection";
import useBookingConfirmation from "./useBookingConfirmation";
import { useState, useMemo } from "react";
import { parse, addHours, isBefore, isEqual, format } from "date-fns";

const useReservation = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedStartTime, setSelectedStartTime] = useState(null);
  const [selectedEndTime, setSelectedEndTime] = useState(null);
  const [bookedTime, setBookedTime] = useState([]);
  const [timeSlots, setTimeSlots] = useState({ openTime: "", closeTime: "" });
  const [pricePerHour, setPricePerHour] = useState(0);



  const { handleDateChange } = useDateSelection(
    setSelectedDate,
    setSelectedStartTime,
    setSelectedEndTime
  );

  const { availableTimes, isTimeSlotBooked } = useTimeSelection(
    selectedDate,
    id,
    setSelectedStartTime,
    setBookedTime,
    setTimeSlots,
    setPricePerHour,
    bookedTime,
    timeSlots
  );

  const isRangeAvailable = (startTime, endTime) => {
    if (!startTime || !endTime) return false;

    const start = parse(startTime, "hh:mm a", new Date());
    const end = parse(endTime, "hh:mm a", new Date());

    if (!isBefore(start, end)) return false;

    const close = parse(timeSlots.closeTime, "hh:mm a", new Date());
    if (isBefore(close, start) || isEqual(close, start)) return false;
    if (!isBefore(end, addHours(close, 1))) return false;

    let current = start;
    while (isBefore(current, end)) {
      const currentLabel = format(current, "hh:mm a");
      if (isTimeSlotBooked(currentLabel)) return false;
      current = addHours(current, 1);
    }

    return true;
  };

  const getNextSlot = (slot) => {
    const base = parse(slot, "hh:mm a", new Date());
    return format(addHours(base, 1), "hh:mm a");
  };

  const handleTimeSelection = (time) => {
    // Check if time is already in selected range - if so, deselect everything
    if (selectedStartTime && selectedEndTime) {
      const current = parse(time, "hh:mm a", new Date());
      const start = parse(selectedStartTime, "hh:mm a", new Date());
      const end = parse(selectedEndTime, "hh:mm a", new Date());
      
      if (current >= start && current < end) {
        // Deselect - clear everything
        setSelectedStartTime(null);
        setSelectedEndTime(null);
        return;
      }
    }

    if (!selectedStartTime) {
      const next = getNextSlot(time);
      if (isRangeAvailable(time, next)) {
        setSelectedStartTime(time);
        setSelectedEndTime(next);
      }
      return;
    }

    if (selectedStartTime && !selectedEndTime) {
      const next = getNextSlot(selectedStartTime);
      if (isRangeAvailable(selectedStartTime, next)) {
        setSelectedEndTime(next);
      }
      return;
    }

    if (time === selectedEndTime) {
      const next = getNextSlot(selectedEndTime);
      if (isRangeAvailable(selectedStartTime, next)) {
        setSelectedEndTime(next);
      }
      return;
    }

    const start = parse(selectedStartTime, "hh:mm a", new Date());
    const selected = parse(time, "hh:mm a", new Date());

    if (isBefore(selected, start) || time === selectedStartTime) {
      const next = getNextSlot(time);
      if (isRangeAvailable(time, next)) {
        setSelectedStartTime(time);
        setSelectedEndTime(next);
      } else {
        setSelectedStartTime(time);
        setSelectedEndTime(null);
      }
      return;
    }

    if (isBefore(start, selected) && selectedEndTime && (time === selectedEndTime || isBefore(selectedEndTime, time))) {
      const next = getNextSlot(time);
      if (isRangeAvailable(selectedStartTime, next)) {
        setSelectedEndTime(next);
      }
      return;
    }
  };

  const duration = useMemo(() => {
    if (!selectedStartTime || !selectedEndTime) return 0;
    const start = parse(selectedStartTime, "hh:mm a", new Date());
    const end = parse(selectedEndTime, "hh:mm a", new Date());
    const diff = (end - start) / (1000 * 60 * 60);
    return diff > 0 ? diff : 0;
  }, [selectedStartTime, selectedEndTime]);

  const { confirmReservation } = useBookingConfirmation(
    id,
    selectedDate,
    selectedStartTime,
    selectedEndTime,
    duration,
    pricePerHour,
    setLoading,
    timeSlots.pricing
  );

  return {
    selectedDate,
    selectedStartTime,
    selectedEndTime,
    duration,
    availableTimes,
    timeSlots,
    handleDateChange,
    handleTimeSelection,
    isTimeSlotBooked,
    confirmReservation,
    pricePerHour,
    loading,
  };
};

export default useReservation;
