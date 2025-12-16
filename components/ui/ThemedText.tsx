import { StyleSheet } from "react-native";
import { Text, TextProps } from "react-native-paper";

export type ThemedTextProps = TextProps<never> & {
  type?: "default" | "semiBold" | "link";
};

export function ThemedText({
  style,
  type = "default",
  ...props
}: ThemedTextProps) {
  return <Text style={[style, styles[type]]} {...props} />;
}

const styles = StyleSheet.create({
  default: {},
  semiBold: {
    fontWeight: "700",
  },
  link: {
    color: "#0a7ea4",
  },
});
