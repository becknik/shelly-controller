import { toast } from '@backpackapp-io/react-native-toast';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useDebouncer } from '@tanstack/react-pacer';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import React, { startTransition, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  SchedulableTriggerInputTypes,
  cancelScheduledNotificationAsync,
  scheduleNotificationAsync,
} from 'expo-notifications';
import Storage from 'expo-sqlite/kv-store';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { AnimatedCountdownCircle } from '@/components/annimations/AnimatedCountdownCircle';
import { ThemedView } from '@/components/themed-view';
import { Button, ButtonText } from '@/components/ui/button';
import { Progress, ProgressFilledTrack } from '@/components/ui/progress';
import { KV_STORE_KEYS } from '@/constants/kv-store';
import { useTheme } from '@/hooks/useTheme';
import { Seconds, s } from '@/types/time';

const BORDER_RAIDIUS = 4.5;

const IP_ADDRESS = '192.168.178.189';
const URL = `http://${IP_ADDRESS}/rpc`;

function IndeterminateProgressBar() {
  const offset = useSharedValue(-100);

  useEffect(() => {
    offset.value = withRepeat(
      withTiming(100, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
      -1,
      false,
    );
  }, [offset]);

  const animatedTrackStyle = useAnimatedStyle(() => ({
    width: '40%',
    height: '100%',
    transform: [{ translateX: `${offset.value}%` }],
  }));

  return (
    <Progress value={100} className="h-1 rounded-none">
      <Animated.View style={animatedTrackStyle}>
        <ProgressFilledTrack className="w-full rounded-full" />
      </Animated.View>
    </Progress>
  );
}

export default function HomeScreen() {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const { data: deviceStatusInfo, isSuccess: isStatusFetchSuccess } = useQuery({
    queryKey: ['deviceStatus'],
    queryFn: () =>
      axios
        .post<{
          timer_duration: number;
          timer_started_at: number;
          output: boolean;
        }>(`${URL}/Switch.GetStatus`, { id: 0 })
        .then((res) => res.data),
    retry: true,
    retryDelay: 500,
    refetchInterval: 5000,
  });
  const isOn = deviceStatusInfo?.output ?? false;
  const prevDeviceStatusInfo = useRef<Required<typeof deviceStatusInfo> | null>(null);

  const stateRestoreStarted = useRef(false);
  const stateRestored = useRef(false);
  const [countdownTime, setCountdownTime] = useState(s(0));
  const [countdown, setCountdown] = useState(s(0));

  const [additionalTime, setAdditionalTime] = useState(s(0));
  const additionalTimePrev = useRef<Seconds>(s(0));
  const [additionalTimeCountdown, setAdditionalTimeCountdown] = useState(s(0));

  useEffect(() => {
    if (!deviceStatusInfo || stateRestoreStarted.current) return;

    const KV_STATE_KEYS = KV_STORE_KEYS.state;
    const promises = [
      Storage.getItem(KV_STATE_KEYS.countdownTime.key),
      Storage.getItem(KV_STATE_KEYS.additionalTime.key),
      Storage.getItem(KV_STATE_KEYS.countdown.key),
    ];
    stateRestoreStarted.current = true;

    Promise.all(promises).then(([countdownTimeStored, additionalTimeStored, countdownStored]) => {
      const restoredAdditionalTime = s(Number(additionalTimeStored) || 0);
      setAdditionalTime(restoredAdditionalTime);
      setCountdownTime(s(Number(countdownTimeStored) || 0));
      additionalTimePrev.current = restoredAdditionalTime;

      const { timer_duration, timer_started_at } = deviceStatusInfo!;

      const elapsedSecs = Date.now() / 1000 - timer_started_at;
      const deltaNow = Math.max(0, timer_duration - elapsedSecs) as Seconds;
      const countdownOld = s(Number(countdownStored) || 0);

      if (countdownOld && countdownOld <= deltaNow) {
        console.log('countdownOld', countdownOld, Math.floor(deltaNow - countdownOld));
        setCountdown(countdownOld);

        setAdditionalTimeCountdown(s(Math.floor(deltaNow - countdownOld)));
      }

      console.log(
        'STORAGE: restored state to:',
        countdownTimeStored,
        additionalTimeStored,
        countdownOld <= deltaNow && countdownOld,
      );

      stateRestored.current = true;
    });
  }, [deviceStatusInfo]);

  const resetTimeState = () => {
    setCountdown(s(0));
    setCountdownTime(s(0));
    setAdditionalTime(s(0));
    additionalTimePrev.current = s(0);
    setAdditionalTimeCountdown(s(0));

    const KV_STATE_KEYS = KV_STORE_KEYS.state;
    Promise.all([
      Storage.setItem(KV_STATE_KEYS.countdownTime.key, '0'),
      Storage.setItem(KV_STATE_KEYS.additionalTime.key, '0'),
      Storage.setItem(KV_STATE_KEYS.countdown.key, '0'),
    ]).then(() => {
      console.log('STORAGE: reset state storage');
    });
  };

  // Device state changed - reset additional time tracking
  useEffect(() => {
    if (prevDeviceStatusInfo.current?.output && prevDeviceStatusInfo.current?.output !== isOn) {
      resetTimeState();

      // Cancel scheduled notification when device is powered off
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { key, type } = KV_STORE_KEYS.notifications.reminder10Minutes;
      Storage.getItem(key).then(async (scheduledNotification) => {
        if (scheduledNotification) {
          const parsed = JSON.parse(scheduledNotification) as typeof type;
          await cancelScheduledNotificationAsync(parsed.id);
          await Storage.removeItem(key);
        }
      });
    } else if (
      !prevDeviceStatusInfo.current?.output &&
      !!prevDeviceStatusInfo.current?.output !== isOn
    ) {
      setCountdownTime(s(deviceStatusInfo?.timer_duration!));
    }

    prevDeviceStatusInfo.current = deviceStatusInfo;
  }, [deviceStatusInfo, isOn]);

  const { mutate: mutateDeviceState } = useMutation({
    mutationFn: async ({
      on,
      increment,
      initTime,
    }: {
      on: boolean;
      increment?: true;
      initTime?: 4;
    }) => {
      const body: Record<string, any> = { id: 0, on };
      if (increment) {
        if (!additionalTimeCountdown) {
          throw new Error('No additional time increment set');
        } else {
          body.toggle_after = countdown + additionalTimeCountdown;
        }
      } else if (initTime) {
        toast('Du faule Sau!', {
          duration: 3000,
        });
        body.toggle_after = initTime * 60 * 60;
      }

      return axios.post(`${URL}/Switch.Set`, body);
    },
    onSuccess: async (_, variables) => {
      await queryClient.refetchQueries({ queryKey: ['deviceStatus'] });

      additionalTimePrev.current = additionalTime;

      if (variables.increment)
        startTransition(async () => {
          const KV_STATE_KEYS = KV_STORE_KEYS.state;

          await Storage.setItem(KV_STATE_KEYS.countdownTime.key, countdownTime.toString());
          await Storage.setItem(KV_STATE_KEYS.additionalTime.key, additionalTime.toString());

          if (additionalTime) {
            await Storage.setItem(KV_STATE_KEYS.countdown.key, countdown.toString());
          }
          console.log(
            'STORAGE: set state to:',
            countdownTime,
            additionalTime,
            additionalTime && countdown,
          );
        });
    },
  });

  const { maybeExecute: mutateDeviceStateDebounced } = useDebouncer(mutateDeviceState, {
    wait: 1000,
    onExecute: () => {},
  });
  const increaseTimeBy5Min = () => {
    setAdditionalTimeCountdown((prev) => s(prev + 300));
    setAdditionalTime((prev) => s(prev + 300));

    mutateDeviceStateDebounced({ on: true, increment: true });
  };

  // Effect to handle countdown ticking and notification scheduling
  useEffect(() => {
    if (!deviceStatusInfo) {
      queryClient.refetchQueries({ queryKey: ['deviceStatus'] });
      return;
    }

    if (!stateRestored.current) return;

    const { timer_duration, timer_started_at } = deviceStatusInfo;

    const getDeviceDeltaNow = () => {
      const elapsedSecs = Date.now() / 1000 - timer_started_at;
      const deltaNow = Math.max(0, timer_duration - elapsedSecs);
      return Math.floor(deltaNow) as Seconds;
    };

    startTransition(async () => {
      const totalRemaining = getDeviceDeltaNow();
      const scheduleTime = totalRemaining - 600;

      if (scheduleTime <= 0) return;

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { key, type } = KV_STORE_KEYS.notifications.reminder10Minutes;
      const scheduledNotification = await Storage.getItem(key);

      const scheduleReminderNotification = async () => {
        return scheduleNotificationAsync({
          content: {
            title: t('title'),
            body: t('10MinutesLeftReminder', { ns: 'notifications' }),
          },
          trigger: {
            type: SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: scheduleTime,
          },
        });
      };

      const newNotificationTimestamp = Date.now() + scheduleTime * 1000;

      if (!scheduledNotification) {
        const notificationId = await scheduleReminderNotification();

        const notificationData = {
          id: notificationId,
          time: newNotificationTimestamp,
        } satisfies typeof type;
        await Storage.setItem(key, JSON.stringify(notificationData));
      } else {
        const parsed = JSON.parse(scheduledNotification) as typeof type;

        // Reschedule if the new time delta is significant
        if (Math.abs(newNotificationTimestamp - parsed.time) > 5000) {
          await cancelScheduledNotificationAsync(parsed.id);
          const notificationId = await scheduleReminderNotification();

          const notificationData = {
            id: notificationId,
            time: newNotificationTimestamp,
          } satisfies typeof type;
          await Storage.setItem(key, JSON.stringify(notificationData));
        }
      }
    });

    const tick = () => {
      const remainingOnDevice = getDeviceDeltaNow();
      setAdditionalTimeCountdown((prev) => {
        // console.log('prev', prev, remainingOnDevice, countdown);

        if (prev > 0) {
          let newAdditionalTime;
          if (countdown >= remainingOnDevice) {
            newAdditionalTime = Math.max(0, prev - (countdown - remainingOnDevice)) as Seconds;
          } else if (remainingOnDevice + (5 as Seconds) >= countdown + prev) {
            newAdditionalTime = Math.max(0, remainingOnDevice - countdown) as Seconds;
          } else {
            const deltaPrev = additionalTimePrev.current! + countdown - remainingOnDevice;
            // console.log('deltaPrev', additionalTimePrev.current, countdown, remainingOnDevice);
            newAdditionalTime = Math.max(0, additionalTime - deltaPrev) as Seconds;
          }

          return newAdditionalTime;
        } else {
          setCountdown(remainingOnDevice);
          return s(0);
        }
      });
    };
    tick();

    const interval = setInterval(tick, 500);
    return () => clearInterval(interval);
  }, [additionalTime, countdown, deviceStatusInfo, queryClient, t]);

  return (
    <ThemedView className="flex-1 justify-center">
      {!isStatusFetchSuccess && <IndeterminateProgressBar />}

      <ThemedView className="flex-row justify-center relative">
        <ThemedView>
          <AnimatedCountdownCircle
            isActive={!!countdown}
            progress={countdown}
            bound={countdownTime}
            additionalProgress={additionalTimeCountdown}
            additionalBound={additionalTime}
          />

          <Button
            variant="ghost"
            className="p-2 rounded-full"
            style={[
              styles.button,
              {
                display: isOn ? 'flex' : 'none',
                top: '60%',
                left: '26%',
              },
            ]}
            onPress={() => mutateDeviceState({ on: false })}
          >
            <Ionicons name="power" size={56} color={theme.colors.primary} />
          </Button>

          <Button
            variant="outline"
            className="px-3 py-2 rounded-full"
            style={[
              styles.button,
              {
                display: isOn ? 'flex' : 'none',
                top: '60%',
                left: '59%',
                height: 74,
                borderColor: theme.colors.primary,
                borderWidth: BORDER_RAIDIUS,
              },
            ]}
            onPress={increaseTimeBy5Min}
          >
            <ButtonText
              style={{
                fontSize: 48,
                fontWeight: '700',
                color: theme.colors.primary,
                lineHeight: 48,
              }}
            >
              +5:00
            </ButtonText>
          </Button>

          <Button
            variant="ghost"
            className="p-2 rounded-full"
            style={[
              styles.button,
              {
                display: isOn ? 'none' : 'flex',
                top: '50%',
                left: '50%',
              },
            ]}
            onPress={() => mutateDeviceState({ on: true })}
            onLongPress={() => mutateDeviceState({ on: true, initTime: 4 })}
            isDisabled={!deviceStatusInfo}
          >
            <Ionicons name="power" size={128} color={theme.colors.primary} />
          </Button>
        </ThemedView>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    transform: [{ translateX: '-50%' }, { translateY: '-50%' }],
    borderRadius: 100,
  },
});
