import { useEffect } from "react";
import { useParams } from "react-router-dom";
import DateSelection from "./DateSelection";
import TimeSelection from "./TimeSelection";
import ReservationSummary from "./ReservationSummary";
import useReservation from "../../hooks/useReservation";
import ReservationSkeleton from "../ui/ReservationSkeleton";

const Reservation = () => {
  const { id } = useParams();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const {
    selectedDate,
    selectedStartTime,
    selectedEndTime,
    duration,
    availableTimes,
    timeSlots,
    pricePerHour,
    handleDateChange,
    handleTimeSelection,
    isTimeSlotBooked,
    confirmReservation,
    loading,
  } = useReservation();

  

if( loading) return <ReservationSkeleton />;

  return (
    <div className="container mx-auto px-4 py-8 mt-6">
      <h2 className="text-2xl font-bold mb-6">Reserve Turf</h2>
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body p-4 sm:p-6">
          <DateSelection
            selectedDate={selectedDate}
            handleDateChange={handleDateChange}
          />
          <TimeSelection
            availableTimes={availableTimes}
            selectedStartTime={selectedStartTime}
            selectedEndTime={selectedEndTime}
            handleTimeSelection={handleTimeSelection}
            isTimeSlotBooked={isTimeSlotBooked}
            timeSlots={timeSlots}
          />
          {selectedStartTime && selectedEndTime && duration > 0 && (
            <ReservationSummary
              selectedDate={selectedDate}
              selectedStartTime={selectedStartTime}
              selectedEndTime={selectedEndTime}
              duration={duration}
              pricePerHour={pricePerHour}
              pricing={timeSlots.pricing}
            />
          )}
          <div className="mt-6">
            <button
              className="btn btn-primary w-full relative bg-green-600 text-white border-none"
              disabled={
                !selectedStartTime ||
                !selectedEndTime ||
                duration <= 0 ||
                loading
              }
              onClick={confirmReservation}
            >
              {loading ? (
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="loading loading-spinner loading-md"></span>
                </span>
              ) : (
                "Confirm Reservation"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reservation;
