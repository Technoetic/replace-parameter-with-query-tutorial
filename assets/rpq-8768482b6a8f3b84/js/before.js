export function total(booking, hour) {
  const unit = hour < 11 ? 8000 : 12000;
  return unit * booking.count;
}
