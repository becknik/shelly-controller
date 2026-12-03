import { useTheme } from 'react-native-paper';
import { createAnimatedComponent, useAnimatedProps, withTiming } from 'react-native-reanimated';
import Svg, { Path, Text } from 'react-native-svg';

import { AppTheme } from '@/hooks/useTheme';
import { Seconds } from '@/types/time';

const radius = 42;
const k = (4 / 3) * Math.tan(Math.PI / 8) * radius;
const radius2 = 48;
const k2 = (4 / 3) * Math.tan(Math.PI / 8) * radius2;
const circumference = 2 * Math.PI * radius;
const circumference2 = 2 * Math.PI * radius2;

type Props = {
  isActive: boolean;
  bound: Seconds;
  progress: Seconds;
  additionalProgress: Seconds;
  additionalBound: Seconds;
};

export const AnimatedCountdownCircle: React.FC<Props> = ({
  isActive,
  bound,
  progress,
  additionalBound,
  additionalProgress,
}) => {
  const theme = useTheme<AppTheme>();

  const totalTime = progress + additionalProgress;
  const { hours, minutes, seconds } = {
    hours: Math.floor(totalTime / 3600),
    minutes: String(Math.floor((totalTime % 3600) / 60)).padStart(2, '0'),
    seconds: String(totalTime % 60).padStart(2, '0'),
  };

  const hasAdditionalTime = additionalProgress > 0;

  const relativeProgress = circumference - (progress / bound) * circumference;

  const relativeProgressAdditional = hasAdditionalTime
    ? circumference2 - (additionalProgress / additionalBound) * circumference2
    : circumference2;

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: withTiming(isActive ? relativeProgress : 1, {
      duration: 500,
    }),
  }));
  const animatedPropsAdditional = useAnimatedProps(() => ({
    strokeDashoffset: withTiming(isActive && hasAdditionalTime ? relativeProgressAdditional : 1, {
      duration: 500,
    }),
  }));

  return (
    <Svg height="400px" width="400px" viewBox="-50 -50 100 100">
      <AnimatedPath
        fill="none"
        stroke={isActive ? theme.colors.primary : theme.colors.outline}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3px"
        strokeDasharray={`${circumference}, 100000`}
        animatedProps={animatedProps}
        d={`
          M 0,${-radius}
          C ${k},${-radius} ${radius},${-k} ${radius},0
          C ${radius},${k} ${k},${radius} 0,${radius}
          C ${-k},${radius} ${-radius},${k} ${-radius},0
          C ${-radius},${-k} ${-k},${-radius} 0,${-radius}
        `}
      />
      {hasAdditionalTime && (
        <AnimatedPath
          fill="none"
          stroke={theme.colors.orange}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3px"
          strokeDasharray={`${circumference2}, 100000`}
          animatedProps={animatedPropsAdditional}
          d={`
          M 0,${-radius2}
          C ${k2},${-radius2} ${radius2},${-k2} ${radius2},0
          C ${radius2},${k2} ${k2},${radius2} 0,${radius2}
          C ${-k2},${radius2} ${-radius2},${k2} ${-radius2},0
          C ${-radius2},${-k2} ${-k2},${-radius2} 0,${-radius2}
        `}
        />
      )}

      <Text
        opacity={isActive ? 1 : 0}
        y="-6"
        stroke={theme.colors.primary}
        fill={theme.colors.primary}
        fontSize="16px"
        textAnchor="middle"
      >
        {hours + ':' + minutes + ':' + seconds}
      </Text>
    </Svg>
  );
};

const AnimatedPath = createAnimatedComponent(Path);
