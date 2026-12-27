export const whatsappIcon =
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2.200a9.700 9.700 0 0 0-8.300 14.700L2.400 21.600l4.800-1.300A9.700 9.700 0 1 0 12 2.200zm0 1.800a7.900 7.900 0 0 1 0 15.800 7.900 7.900 0 0 1-4.100-1.100l-.3-.2-2.700.7.700-2.600-.2-.3A7.900 7.900 0 0 1 12 4zM8.500 7.700c-.2 0-.5.100-.7.300-.3.300-1 1-1 2.300s1 2.600 1.100 2.800c.1.200 1.900 3 4.700 4.100 2.300.9 2.800.7 3.300.7s1.600-.7 1.800-1.300c.2-.6.2-1.200.2-1.300-.1-.1-.3-.2-.6-.300l-1.800-.9c-.2-.1-.4-.1-.6.1l-.8 1c-.2.200-.300.200-.6.100a6.500 6.500 0 0 1-3.200-2.800c-.200-.4.200-.4.700-1.300.1-.2 0-.3 0-.5l-.9-2c-.2-.5-.4-.500-.6-.500z"/></svg>'

export const arrowIcon = (flip) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"${flip ? ' style="transform:scaleX(-1)"' : ''}><path d="M4 12h15M12.500 5l7 7-7 7"/></svg>`

export const plusIcon =
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round"><path class="v" d="M12 5v14"/><path d="M5 12h14"/></svg>'

export const closeIcon =
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'

/** Wordmark redrawn as vector from the packaging. Letters follow the text colour, the smile can stay red. */
export const logo = (id) => `<svg viewBox="40 20 1010 690" aria-hidden="true" fill="currentColor">
  <clipPath id="${id}-g"><path d="M0 0h232v690H0z"/></clipPath><clipPath id="${id}-d"><path d="M0 0h741v690H0z"/></clipPath>
  <g transform="rotate(1.75 530 300)">
    <path clip-path="url(#${id}-g)" fill-rule="evenodd" d="M170 141a116 116 0 1 0 0 232 116 116 0 0 0 0-232zm4 58a58 58 0 1 1 0 116 58 58 0 0 1 0-116z"/>
    <path d="M211 140h42a8 8 0 0 1 8 8v226c0 46-14 76-46 98-4 3-9 2-12-2l-21-27c-3-4-2-8 2-11 14-10 19-24 19-50V148a8 8 0 0 1 8-8z"/>
    <path d="M313 137h42a8 8 0 0 1 8 8v14c16-20 42-28 69-22 5 1 7 4 6 9-2 15-6 28-13 41-2 4-5 6-10 5-30-5-52 14-52 47v115a8 8 0 0 1-8 8h-42a8 8 0 0 1-8-8V145a8 8 0 0 1 8-8z"/>
    <rect x="469" y="133" width="58" height="224" rx="8"/><circle cx="499" cy="71" r="32"/>
    <path clip-path="url(#${id}-d)" fill-rule="evenodd" d="M684 126a116 116 0 1 0 0 232 116 116 0 0 0 0-232zm4 58a58 58 0 1 1 0 116 58 58 0 0 1 0-116z"/>
    <rect x="712" y="43" width="58" height="307" rx="8"/>
    <path fill-rule="evenodd" d="M915 126a109 109 0 1 0 0 218 109 109 0 0 0 0-218zm0 55a54 54 0 1 1 0 108 54 54 0 0 1 0-108z"/>
    <g class="logo__smile"><path d="M158 530l34-19c7-4 12-2 17 4 76 92 192 139 335 137 172-2 314-90 411-256 3-5 7-6 12-4l11 6c5 3 6 7 3 13C884 612 712 706 520 704 362 702 232 646 153 545c-5-6-3-11 5-15z"/><path d="M93 434l33-17c7-3 11-1 14 5 8 18 20 38 36 57 4 5 2 9-4 8-34-3-62-18-82-42-4-5-3-8 3-11z"/></g>
  </g></svg>`
