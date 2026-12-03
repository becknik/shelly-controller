import { Tagged } from "type-fest";

export type Seconds = Tagged<number, 'seconds'>;
export const s = (n: number) => n as Seconds;
