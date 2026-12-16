import type { ImageSourcePropType } from "react-native";

/** Normalize local Metro asset ids and remote URIs for expo-image. */
export function toExpoImageSource(
  image: string | number | null | undefined,
): ImageSourcePropType | undefined {
  if (image == null || image === "") return undefined;
  if (typeof image === "string") return { uri: image };
  return image;
}
