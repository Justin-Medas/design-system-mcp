import { createTheme } from "@mui/material/styles";

export type AppMode = "light" | "dark";

export function createAppTheme(mode: AppMode) {
  return mode === "dark" ? createTheme({ palette: { mode: "dark" } }) : createTheme();
}
