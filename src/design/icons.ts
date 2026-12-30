import iconDefinitions from "./icons.generated.json";

export type IconName = keyof typeof iconDefinitions.icons | keyof typeof iconDefinitions.aliases;
export { iconDefinitions };
