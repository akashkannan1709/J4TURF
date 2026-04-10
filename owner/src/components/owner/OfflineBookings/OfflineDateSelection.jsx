import { format, addDays, isSameDay } from "date-fns";

const OfflineDateSelection = ({ selectedDate, handleDateChange }) => {
  const today = new Date();
  const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  // Generate 30 days starting from today
  const days = Array.from({ length: 30 }, (_, i) => addDays(today, i));

  return (
    <div className="flex flex-col space-y-4 mb-6">
      {/* Calendar Grid */}
      <div className="overflow-x-auto bg-base-100 p-4 rounded-lg border border-base-300">
        {/* Days Header */}
        <div className="flex gap-2 mb-4 pb-4">
          {days.map((date, idx) => {
            const isToday = isSameDay(date, today);
            const isSelected = isSameDay(date, selectedDate);
            const dayName = dayNames[date.getDay()];
            const day = format(date, "d");
            const month = format(date, "MMM");

            return (
              <button
                key={idx}
                onClick={() => handleDateChange(date)}
                className={`flex flex-col items-center justify-center p-2 rounded-lg min-w-20 transition-all ${
                  isSelected
                    ? "bg-green-600 text-white border-2 border-green-700"
                    : isToday
                    ? "bg-blue-600 text-white border border-blue-700"
                    : "bg-base-200 text-base-content hover:bg-base-300 border border-base-300"
                }`}
              >
                {isToday && !isSelected && <span className="text-xs font-bold mb-1">TODAY</span>}
                {isSelected && <span className="text-xs font-bold mb-1">SELECTED</span>}
                <span className="text-xs font-semibold">{dayName}</span>
                <span className="text-lg font-bold">{day}</span>
                <span className="text-xs">{month}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default OfflineDateSelection;
