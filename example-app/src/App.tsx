import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import type { ReactElement } from "react";
import { useMemo } from "react";
import { createAppTheme, type AppMode } from "./theme";
import { useHashRoute, type RouteId } from "./routes";
import { AccountsScreen } from "./screens/AccountsScreen";
import { DashboardScreen } from "./screens/DashboardScreen";
import { LoginScreen } from "./screens/LoginScreen";
import { TradeScreen } from "./screens/TradeScreen";
import { TransactionsScreen } from "./screens/TransactionsScreen";

const SCREENS: Record<RouteId, () => ReactElement> = {
  login: LoginScreen,
  accounts: AccountsScreen,
  trade: TradeScreen,
  transactions: TransactionsScreen,
  dashboard: DashboardScreen,
};

function modeFromSearch(search: string): AppMode {
  return new URLSearchParams(search).get("theme") === "dark" ? "dark" : "light";
}

export function App() {
  const route = useHashRoute();
  const theme = useMemo(() => createAppTheme(modeFromSearch(window.location.search)), []);
  const Screen = SCREENS[route];
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Screen />
    </ThemeProvider>
  );
}
