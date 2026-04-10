import {
  parseISO,
  addHours,
  addMinutes,
  setYear,
  setMonth,
  setDate,
  setHours,
  setMinutes,
} from "date-fns";

function adjustTime(timeString, selectedTurfDate) {
  // Parse the selected turf date
  const turfDate = parseISO(selectedTurfDate);

  // Handle time-only format (HH:mm)
  let originalTime;
  if (timeString && typeof timeString === "string" && timeString.includes(":")) {
    const [hours, minutes] = timeString.split(":").map(Number);
    originalTime = setMinutes(setHours(new Date(turfDate), hours), minutes);
  } else {
    // Assume it's a full ISO string
    originalTime = parseISO(timeString);
  }

  // Add 5 hours and 30 minutes
  let adjustedTime = addMinutes(addHours(originalTime, 5), 30);

  // Set the date components from the selectedTurfDate
  adjustedTime = setYear(adjustedTime, turfDate.getFullYear());
  adjustedTime = setMonth(adjustedTime, turfDate.getMonth());
  adjustedTime = setDate(adjustedTime, turfDate.getDate());

  return adjustedTime;
}

export default adjustTime;
