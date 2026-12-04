export const BIRTHDAY_FLAG_KEY = 'birthday_card_enabled';

// Keep existing installations visible until an admin explicitly disables it.
export const isBirthdayEnabled = (value?: string | null): boolean => value !== 'false';

export const shouldShowBirthday = (value: string | null | undefined, hiddenForArea: boolean): boolean =>
  isBirthdayEnabled(value) && !hiddenForArea;