import i18n from '~/i18n';

type Translate = (key: string, params?: Record<string, string>) => string | undefined;

// The backend reuses the same code for several situations: these messages are more precise
// than the code alone. Everything else is translated from `apiErrors.<errorCode>`.
const MESSAGE_VARIANTS: Array<[string, RegExp, string]> = [
  ['REQUEST_NOT_FOUND', /confirmation is already pending/i, 'cancellationPending'],
  ['REQUEST_NOT_FOUND', /already been confirmed or disputed/i, 'cancellationHandled'],
  ['REQUEST_NOT_FOUND', /not pending cancellation/i, 'cancellationNotPending'],
  ['REQUEST_NOT_FOUND', /completed request/i, 'requestCompleted'],
  ['REQUEST_NOT_FOUND', /already been settled/i, 'requestSettled'],
  ['REQUEST_NOT_FOUND', /already cancelled/i, 'requestCancelled'],
  ['REQUEST_NOT_FOUND', /already rejected/i, 'requestRejected'],
  ['REQUEST_NOT_COMPLETED', /before the travel date/i, 'completeTooEarly'],
  ['VALIDATION_ERROR', /airports cannot be the same/i, 'sameAirports'],
  ['VALIDATION_ERROR', /must be in the future|cannot be in the past/i, 'datePast'],
  ['AUTH_INVALID_CREDENTIALS', /reset code/i, 'resetCode'],
  ['AUTH_ACCOUNT_ALREADY_EXISTS', /^email is already/i, 'emailUsed'],
  ['AUTH_ACCOUNT_ALREADY_EXISTS', /^phone number already/i, 'phoneUsed'],
  ['AUTH_ACCOUNT_ALREADY_EXISTS', /registration already completed/i, 'registrationDone'],
  ['FAILED_TO_UPLOAD_FILES', /phone verification code/i, 'phoneCode'],
  ['PAYMENT_PROCESSING_FAILED', /payment method is required/i, 'paymentMethodRequired'],
  ['MESSAGE_UNAUTHORIZED', /own announcement/i, 'ownAnnouncement'],
  ['TRAVEL_CANNOT_BE_UPDATED', /already allocated/i, 'weightAllocated'],
  ['TRAVEL_CANNOT_BE_UPDATED', /non-shared weight/i, 'weightShared'],
  ['INSUFFICIENT_WEIGHT_AVAILABLE', /only (\d+(?:\.\d+)?)\s?kg available/i, 'weightLeft'],
];

const PAYMENT_VARIANTS: Array<[RegExp, string]> = [
  [/declined/i, 'PAYMENT_CARD_DECLINED'],
  [/insufficient funds/i, 'PAYMENT_INSUFFICIENT_FUNDS'],
  [/expired/i, 'PAYMENT_CARD_EXPIRED'],
  [/3D Secure|additional authentication/i, 'PAYMENT_REQUIRES_ACTION'],
];

/** Translated message for a backend error body, or undefined when its code is unknown. */
const translateApiError = (code: string, message: string, translate: Translate) => {
  for (const [variantCode, pattern, key] of MESSAGE_VARIANTS) {
    if (variantCode !== code) continue;
    const match = message.match(pattern);
    if (match) return translate(`apiErrors.details.${key}`, match[1] ? { value: match[1] } : undefined);
  }

  if (code === 'PAYMENT_PROCESSING_FAILED') {
    const variant = PAYMENT_VARIANTS.find(([pattern]) => pattern.test(message));
    if (variant) return translate(`apiErrors.${variant[1]}`);
  }

  return translate(`apiErrors.${code}`);
};

const translate: Translate = (key, params) => (i18n.exists(key) ? i18n.t(key, params) : undefined);

/**
 * Replaces the English backend message with its translation, so every screen that shows
 * `error.message` or `error.response.data.message` is localized. The backend text is kept
 * in `originalMessage`.
 */
export const localizeApiError = (error: any) => {
  const data = error?.response?.data;
  if (!data || typeof data !== 'object' || typeof data.errorCode !== 'string') return error;
  if (data.originalMessage !== undefined) return error;

  const original = Array.isArray(data.message) ? data.message.join(' ') : String(data.message ?? '');
  const translated = translateApiError(data.errorCode, original, translate);
  if (!translated) return error;

  data.originalMessage = original;
  data.message = translated;
  error.message = translated;
  return error;
};

export function getLocalizedApiMessage(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) return undefined;
  const response = (error as { response?: { data?: unknown } }).response;
  const body = response?.data ?? error;
  if (typeof body !== 'object' || body === null) return undefined;
  const { originalMessage, message } = body as { originalMessage?: unknown; message?: unknown };
  return typeof originalMessage === 'string' && typeof message === 'string' ? message : undefined;
}
