export function colorFor(magnitude) {
  if (magnitude >= 5) return "#d32f2f";
  if (magnitude >= 4) return "#f57c00";
  if (magnitude >= 2) return "#fbc02d";
  return "#388e3c";
}