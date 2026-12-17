/** A form's values by field name, as the inputs hold them. */
export type FormValues = Record<string, string>;

/**
 * Whether the values differ from the saved ones. Surrounding whitespace does not count: the
 * backend trims it, so a space typed at the end changes nothing that would be saved.
 */
export const isFormDirty = <T extends FormValues>(values: T, saved: T) =>
  Object.keys(saved).some((name) => values[name].trim() !== saved[name].trim());

/** Whether every required field is filled in and the values differ from the saved ones. */
export const canSubmit = <T extends FormValues>(values: T, saved: T, required: (keyof T)[]) =>
  required.every((name) => values[name].trim() !== '') && isFormDirty(values, saved);
