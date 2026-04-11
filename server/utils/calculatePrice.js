/**
 * Calculate the price for a booking based on time slot and pricing structure
 * @param {Date} startTime - Start time of the booking
 * @param {Date} endTime - End time of the booking
 * @param {Object} pricing - Pricing structure { weekdayMorning, weekdayEvening, weekendMorning, weekendEvening }
 * @returns {number} Total price for the booking
 */
export const calculatePrice = (startTime, endTime, pricing) => {
  const start = new Date(startTime);
  const end = new Date(endTime);
  
  let totalPrice = 0;
  let currentTime = new Date(start);

  // Process each hour in the booking
  while (currentTime < end) {
    const hour = currentTime.getHours();
    const dayOfWeek = currentTime.getDay(); // 0 = Sunday, 6 = Saturday
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    // Determine if it's morning (6am-5pm) or evening (6pm-11pm)
    let hourlyRate;
    if (hour >= 6 && hour < 17) {
      // Morning: 6am to 5pm
      hourlyRate = isWeekend ? pricing.weekendMorning : pricing.weekdayMorning;
    } else if (hour >= 17 && hour < 23) {
      // Evening: 6pm to 11pm
      hourlyRate = isWeekend ? pricing.weekendEvening : pricing.weekdayEvening;
    } else {
      // Outside operational hours (shouldn't happen with proper validation)
      hourlyRate = isWeekend ? pricing.weekendMorning : pricing.weekdayMorning;
    }

    totalPrice += hourlyRate;

    // Move to next hour
    currentTime.setHours(currentTime.getHours() + 1);
  }

  return totalPrice;
};

export default calculatePrice;
