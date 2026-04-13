/** Native LCD buffer resolution (logical pixels). */
export const LCD_WIDTH = 96
/** Taller buffer so the on-device LCD plane fills the bezel opening vertically. */
export const LCD_HEIGHT = 96
/** Bottom rows reserved for HUD bars and icons; pet is laid out above this. */
export const LCD_HUD_RESERVED = 14

/** CSS / layout hint for documentation; texture uses LCD_* above. */
export const LCD_ASPECT = LCD_WIDTH / LCD_HEIGHT
