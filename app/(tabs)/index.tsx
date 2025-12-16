import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/ui/ThemedText";
import React, { useEffect, useState } from "react";
import { Button, useTheme } from "react-native-paper";
import Svg, { Path, Text } from "react-native-svg";
import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet } from "react-native";
import { useQuery, useMutation } from "@tanstack/react-query";

const radius = 45;
const k = (4 / 3) * Math.tan(Math.PI / 8) * radius;
const circumference = 2 * Math.PI * radius;

const BORDER_RAIDIUS = 4.5;

const IP_ADDRESS = "192.168.178.92";
const URL = `http://${IP_ADDRESS}/rpc`;

type Result<T> = { success: true; data: T } | { success: false; error: string };

export default function HomeScreen() {
  const theme = useTheme();

  const [startTime, setStartTime] = useState<null | number>(null);
  const [timer, setTimer] = useState<number>(0);

  const [countdown, setCountdown] = useState<number>(0);

  useEffect(() => {
    if (!startTime) {
      setCountdown(0);
      return;
    }

    const interval = setInterval(() => {
      setCountdown(Date.now() - startTime + timer);
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, timer]);

  const { hours, minutes, seconds } = (() => {
    const totalSeconds = Math.max(0, Math.floor(countdown));
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return {
      hours: hrs,
      minutes: String(mins).padStart(2, "0"),
      seconds: String(secs).padStart(2, "0"),
    };
  })();

const useDeviceStatus = () =>
  useQuery({
    queryKey: ["device", "status"],
    queryFn: () =>
      fetch(`${URL}/Switch.GetStatus`, {
        method: "POST",
        body: JSON.stringify({ id: 0 }),
      }).then((r) => r.json()),
    retry: 2,
    staleTime: 5000,
  });

const useSetState = () =>
  useMutation({
    mutationFn: (payload: object) =>
      fetch(`${URL}/Switch.Set`, {
        method: "POST",
        body: JSON.stringify(payload),
      }).then((r) => r.json()),
    retry: 1,
  });


  async function deviceFetch<T>(
    endpoint: string,
    body: object,
  ): Promise<Result<T>> {
    try {
      const response = await fetch(URL + endpoint, {
        method: "POST",
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        return { success: false, error: `HTTP ${response.status}` };
      }

      const data = await response.json();
      return { success: true, data };
    } catch (e) {
      return {
        success: false,
        error: e instanceof Error ? e.message : "Unknown error",
      };
    }
  }

  const getDeviceStatus = () =>
    deviceFetch<{ timer_duration: number; timer_started_at: number }>(
      "Switch.GetStatus",
      { id: 0 },
    );

  const setDeviceState = (on: boolean, toggle_after?: number) =>
    deviceFetch("Switch.Set", {
      id: 0,
      on,
      ...(toggle_after && { toggle_after }),
    });

  const startTimer = () => {
    const { data: status, isPending } = useDeviceStatus();
    const { mutate: setState } = useSetState();

    if (isPending) return <div>Loading...</div>;
    if (!status) return <div>Device offline</div>;
    // ...
  };
  const startTimer = async () => {
    const powerOnResult = await setDeviceState(true);

    if (!powerOnResult.success) {
      throw new Error(`Device unreachable: ${powerOnResult.error}`);
    }

    const statusResult = await getDeviceStatus();
    if (!statusResult.success) return;

    const { timer_started_at, timer_duration } = statusResult.data;
    setStartTime(timer_started_at);
    setTimer(timer_duration);
  };

  const increaseTimerBy = async (min: "5min" | "10min") => {
    const increment = min === "5min" ? 300 : 600;

    const result = await setDeviceState(true, timer! + increment);

    if (result.success) {
      setTimer((prev) => prev! + increment);
    } else {
      console.error(`Failed to increase timer: ${result.error}`);
    }
  };

  return (
    <ThemedView style={{ flex: 1, justifyContent: "center" }}>
      <ThemedView
        style={{
          alignItems: "center",
        }}
      >
        <ThemedView style={{ position: "relative", marginTop: 48 }}>
          <Svg
            height="400px"
            width="400px"
            viewBox="-50 -50 100 100"
            style={{ alignSelf: "center" }}
          >
            <Path
              fill="none"
              stroke={startTime ? theme.colors.primary : theme.colors.outline}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3px"
              strokeDasharray={`${circumference}, 100000`}
              strokeDashoffset={
                startTime
                  ? circumference - (countdown! / timer!) * circumference
                  : 0
              }
              d={`
                M 0,${-radius}
                C ${k},${-radius} ${radius},${-k} ${radius},0
                C ${radius},${k} ${k},${radius} 0,${radius}
                C ${-k},${radius} ${-radius},${k} ${-radius},0
                C ${-radius},${-k} ${-k},${-radius} 0,${-radius}
              `}
            />
            <Text
              y="-6"
              stroke={theme.colors.primary}
              fill={theme.colors.primary}
              fontSize="16px"
              textAnchor="middle"
            >
              {startTime && `${hours}:${minutes}:${seconds}`}
            </Text>
          </Svg>

          <Button
            style={[
              styles.button,
              {
                display: !startTime ? "none" : "flex",
                left: "24%",
              },
            ]}
            labelStyle={{
              lineHeight: 38 + BORDER_RAIDIUS * 2,
              margin: 0,
            }}
            onPress={resetTimer}
          >
            <Ionicons name="power" size={56} color={theme.colors.primary} />
          </Button>

          <Button
            style={[
              styles.button,
              {
                display: !startTime ? "none" : "flex",
                left: "53%",
                height: 74,
                borderColor: theme.colors.primary,
                borderWidth: BORDER_RAIDIUS,
              },
            ]}
            labelStyle={{
              margin: 8,
            }}
            mode="outlined"
            onPress={increaseTimerBy}
          >
            <ThemedText
              type="semiBold"
              style={[
                {
                  fontSize: 48,
                  color: theme.colors.primary,
                  lineHeight: 48,
                },
              ]}
            >
              +5:00
            </ThemedText>
          </Button>

          <Button
            style={[
              styles.button,
              {
                display: startTime ? "none" : "flex",
                top: "50%",
                left: "44%",
              },
            ]}
            labelStyle={{
              lineHeight: 128,
              margin: 0,
            }}
            onPress={startTimer}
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
    top: "63%",
    position: "absolute",
    transform: [{ translateX: "-50%" }, { translateY: "-50%" }],
    borderRadius: 100,
  },
});
