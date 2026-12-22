// Abovyan 50 shares one footprint between its auditorium and the office wing.
// Use the low roof as the datum for the five storeys set back from its edge.
export const administration = 187141017
export const hallHeight = 9.26
export const adminHeight = hallHeight + 14.925
export const seating = [875.4, -348.85, Math.atan2(-0.3, 19.6), 18.608, 0.734, -0.75, 3.29, 20, 0.417]
export function upperAdministration(pts) {
  const step = { x: pts[1].x, z: pts[1].z - 11.8 }
  return [pts[19], step, ...pts.slice(1, 3), pts[8], ...pts.slice(9, 19)]
}
