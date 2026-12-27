const compact = matchMedia('(max-width: 900px) and (min-height: 541px), (max-aspect-ratio: 1/1)')
const short = matchMedia('(max-height: 540px) and (min-aspect-ratio: 1/1)')

/** True on phones and upright tablets. The journey, product and tunnel styles use this same condition. */
export const isCompact = () => compact.matches

/** True on phones held sideways. */
export const isShort = () => short.matches
