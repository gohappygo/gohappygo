type NotificationLike = { notificationType?: string; title?: string; message?: string };
type Translate = (key: string) => string;

// Titles sent by the backend. They are more precise than the type, which is shared by
// several events (e.g. REQUEST_ACCEPTED is sent to both the buyer and the seller).
const KEY_BY_TITLE: Record<string, string> = {
  'New Request Received': 'requestReceived',
  'You Accepted a Request': 'requestAcceptedByYou',
  'Request Accepted': 'requestAccepted',
  'Request Cancelled': 'requestCancelled',
  'Request Rejected': 'requestRejected',
  'You Rejected a Request': 'requestRejectedByYou',
  'Request Completed': 'requestCompleted',
  'Booking Completed': 'requestCompleted',
  'New Review Received': 'reviewReceived',
  'New Message': 'messageReceived',
  'Demand Published Successfully': 'demandPublished',
  'Travel Published Successfully': 'travelPublished',
  'New Demand Matches Your Alert': 'demandMatched',
  'New Travel Matches Your Alert': 'travelMatched',
  'Account Verified': 'accountVerified',
  'Verification Documents Received': 'documentsReceived',
  'Payment Received': 'paymentReceived',
  'Alert Created Successfully': 'alertCreated',
  'Action required: cancellation': 'cancellationRequired',
  'Cancellation submitted': 'cancellationPending',
  'Cancellation confirmed': 'cancellationConfirmed',
  'Cancellation automatically approved': 'cancellationAutoApproved',
  'Request auto-cancelled': 'requestAutoCancelled',
  'Cancellation disputed': 'cancellationDisputed',
};

const KEY_BY_TYPE: Record<string, string> = {
  REQUEST_SUBMITTED: 'requestReceived',
  REQUEST_ACCEPTED: 'requestAccepted',
  REQUEST_REJECTED: 'requestRejected',
  REQUEST_COMPLETED: 'requestCompleted',
  REQUEST_CANCELLED: 'requestCancelled',
  REQUEST_DELIVERED: 'requestDelivered',
  CANCELLATION_CONFIRMATION_REQUIRED: 'cancellationRequired',
  CANCELLATION_PENDING: 'cancellationPending',
  CANCELLATION_CONFIRMED: 'cancellationConfirmed',
  CANCELLATION_DISPUTED: 'cancellationDisputed',
  REVIEW_RECEIVED: 'reviewReceived',
  MESSAGE_RECEIVED: 'messageReceived',
  TRAVEL_PUBLISHED: 'travelPublished',
  TRAVEL_CANCELLED: 'travelCancelled',
  DEMAND_PUBLISHED: 'demandPublished',
  TRAVEL_MATCHED: 'travelMatched',
  DEMAND_MATCHED: 'demandMatched',
  PAYMENT_RECEIVED: 'paymentReceived',
  PAYMENT_COMPLETED: 'paymentCompleted',
  TRANSACTION_CREATED: 'transactionCreated',
  ACCOUNT_VERIFIED: 'accountVerified',
  ACCOUNT_VERIFICATION_FAILED: 'accountVerificationFailed',
  VERIFICATION_DOCUMENTS_RECEIVED: 'documentsReceived',
};

/** Localized title and message of a notification; unknown ones keep the backend text. */
export const getNotificationText = (notification: NotificationLike, t: Translate) => {
  const type = notification.notificationType ?? '';
  const title = notification.title?.trim() ?? '';

  // Same title for the buyer (their booking is cancelled) and the traveler (their listing is)
  const key =
    title === 'Travel Cancelled'
      ? type === 'TRAVEL_CANCELLED'
        ? 'travelCancelled'
        : 'travelCancelledBuyer'
      : (KEY_BY_TITLE[title] ?? KEY_BY_TYPE[type]);

  if (!key) return { title, message: notification.message ?? '' };
  return {
    title: t(`notificationTexts.${key}.title`),
    message: t(`notificationTexts.${key}.message`),
  };
};
