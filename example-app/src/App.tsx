import AppBar from "@mui/material/AppBar";
import Container from "@mui/material/Container";
import CssBaseline from "@mui/material/CssBaseline";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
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

const TABS: { route: RouteId; label: string }[] = [
  { route: "accounts", label: "Accounts" },
  { route: "trade", label: "Trade" },
  { route: "transactions", label: "Transactions" },
  { route: "dashboard", label: "Dashboard" },
];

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
      {route === "login" ? (
        <Screen />
      ) : (
        <>
          <AppBar position="static">
            <Toolbar>
              <Typography variant="h6" component="div" sx={{ mr: 3 }}>
                Example Bank
              </Typography>
              <Tabs value={route} textColor="inherit">
                {TABS.map((tab) => (
                  <Tab key={tab.route} label={tab.label} value={tab.route} href={`#/${tab.route}`} component="a" sx={{ opacity: 1 }} />
                ))}
              </Tabs>
            </Toolbar>
          </AppBar>
          <Container component="main">
            <Screen />
          </Container>
        </>
      )}
    </ThemeProvider>
  );
}
