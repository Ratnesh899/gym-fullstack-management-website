function pad(n) { return String(n).padStart(2, "0"); }

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];

function formatDateTime(date) {
  if (!date) return null;
  const d = new Date(date);
  const dayName = DAYS[d.getDay()];
  const day = d.getDate();
  const month = MONTHS[d.getMonth()];
  const year = d.getFullYear();
  let hours = d.getHours();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  const minutes = pad(d.getMinutes());
  return {
    date: `${day} ${month} ${year}`,
    day: dayName,
    time: `${hours}:${minutes} ${ampm}`,
    full: `${dayName}, ${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`,
    iso: d.toISOString(),
  };
}

module.exports = { formatDateTime };
