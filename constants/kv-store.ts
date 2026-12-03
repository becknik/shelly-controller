import { Seconds } from '@/types/time';

export const KV_STORE_KEYS = {
  state: {
    countdown: {
      key: 'countdown',
      type: 0 as Seconds | null,
    },
    countdownTime: {
      key: 'countdown-time',
      type: 0 as Seconds,
    },
    // for the length of the outer circle
    additionalTime: {
      key: 'additional-time',
      type: 0 as Seconds,
    },
    additionalTimeCountdown: {
      key: 'additional-time-countdown',
      type: 0 as Seconds,
    },
  },
  notifications: {
    reminder10Minutes: {
      key: 'notification-10-minutes',
      type: {
        id: '' as string,
        time: 0 as number,
      },
    },
  },
} as const;
