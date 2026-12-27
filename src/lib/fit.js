const meter = document.createElement('canvas').getContext('2d')

export const upper = (text) => text.toLocaleUpperCase('es')

/** Width of a line of display type, in em. */
export function textWidth(text) {
  meter.font = '700 100px "Fredoka Variable"'
  return meter.measureText(text).width / 100
}

/** Largest font size, in px, at which the rows fit the given box. */
export function fitRows(rows, width, height, lineHeight = 0.82) {
  return Math.min(width / Math.max(...rows.map(textWidth)), height / (rows.length * lineHeight))
}
