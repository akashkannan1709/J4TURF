import { parse, isAfter, addHours } from "date-fns";

const TimeSelection = ({
  availableTimes,
  selectedStartTime,
  selectedEndTime,
  handleTimeSelection,
  isTimeSlotBooked,
  timeSlots,
}) => {
  const isTimeSlotSelected = (time) => {
    if (!selectedStartTime) return false;

    const current = parse(time, "hh:mm a", new Date());
    const start = parse(selectedStartTime, "hh:mm a", new Date());

    if (!selectedEndTime) {
      return current.getTime() === start.getTime();
    }

    const end = parse(selectedEndTime, "hh:mm a", new Date());
    return current >= start && current < end;
  };

  const isTimeSlotDisabled = (time) => {
    const closeTime = parse(timeSlots.closeTime, "hh:mm a", new Date());
    const currentTime = parse(time, "hh:mm a", new Date());

    return isAfter(currentTime, closeTime) || isTimeSlotBooked(time);
  };

  return (
    <div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-3">Select Time Slot</h3>
        <div className="flex flex-wrap gap-3 text-sm text-gray-700">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-white border border-green-400"></span>
            Available
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-green-500"></span>
            Selected
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-gray-700 border border-gray-600"></span>
            Booked
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 sm:gap-4">
        {availableTimes.map((time) => {
          const selected = isTimeSlotSelected(time);
          const disabled = isTimeSlotDisabled(time);
          return (
            <button
              key={time}
              style={{
                backgroundColor: selected ? "#22c55e" : disabled ? "#dc2626" : "white",
                borderColor: selected ? "#16a34a" : disabled ? "#991b1b" : "#86efac",
                color: selected || disabled ? "white" : "#16a34a",
              }}
              className={`btn btn-sm border-2 transition-colors cursor-${
                disabled ? "not-allowed" : "pointer"
              }`}
              onClick={() => handleTimeSelection(time)}
              disabled={disabled}
            >
              {time}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TimeSelection;
