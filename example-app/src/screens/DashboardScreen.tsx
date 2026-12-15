import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import Grid from "@mui/material/Grid";
import LinearProgress from "@mui/material/LinearProgress";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { useEffect, useId, useState } from "react";
import { getPortfolio, type Portfolio } from "../api";
import { formatCurrency } from "../format";

// Dashboard pattern (specs/09 §2.5). The shell provides the AppBar and the main
// landmark (specs/10 §2), so this screen renders no AppBar or Container of its own.
export function DashboardScreen() {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);

  useEffect(() => {
    let active = true;
    void getPortfolio().then((result) => {
      if (active) setPortfolio(result.data);
    });
    return () => {
      active = false;
    };
  }, []);

  if (portfolio === null) {
    return (
      <Stack spacing={3} aria-busy="true">
        <Skeleton variant="text" width={200} height={48} />
        <Skeleton variant="rectangular" height={120} />
        <Skeleton variant="rectangular" height={320} />
      </Stack>
    );
  }

  return (
    <Stack spacing={3} data-testid="screen-ready">
      <Typography variant="h4" component="h1">
        Dashboard
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <SummaryCard label="Total value" value={formatCurrency(portfolio.totalValue)} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <SummaryCard label="Day change" value={portfolio.dayChange} signed />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <SummaryCard label="Total gain" value={portfolio.totalGain} signed />
        </Grid>
      </Grid>
      <HoldingsCard portfolio={portfolio} />
      <AllocationCard portfolio={portfolio} />
    </Stack>
  );
}

// Formats a gain or loss with a sign: "+$215.40" or "-$10.00".
function formatSigned(amount: number): string {
  return `${amount < 0 ? "-" : "+"}${formatCurrency(Math.abs(amount))}`;
}

function SummaryCard({ label, value, signed = false }: { label: string; value: number | string; signed?: boolean }) {
  const titleId = useId();
  const isNumber = typeof value === "number";
  const isGain = isNumber && value >= 0;
  const text = typeof value === "number" ? formatSigned(value) : value;
  const color = !signed ? "text.primary" : isGain ? "success.main" : "error.main";

  return (
    <Card component="article" aria-labelledby={titleId} sx={{ height: "100%" }}>
      <CardContent>
        <Typography variant="body2" color="text.secondary" component="h2" id={titleId}>
          {label}
        </Typography>
        <Typography variant="h4" component="p" color={color} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {text}
          {signed &&
            (isGain ? (
              <ArrowUpwardIcon aria-hidden="true" fontSize="small" />
            ) : (
              <ArrowDownwardIcon aria-hidden="true" fontSize="small" />
            ))}
        </Typography>
      </CardContent>
    </Card>
  );
}

function HoldingsCard({ portfolio }: { portfolio: Portfolio }) {
  return (
    <Card>
      <CardHeader title="Holdings" />
      <TableContainer>
        <Table size="small" aria-label="Holdings">
          <TableHead>
            <TableRow>
              <TableCell>Symbol</TableCell>
              <TableCell>Name</TableCell>
              <TableCell align="right">Shares</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell align="right">Value</TableCell>
              <TableCell align="right">Day change</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {portfolio.holdings.map((holding) => (
              <TableRow key={holding.symbol}>
                <TableCell>{holding.symbol}</TableCell>
                <TableCell>{holding.name}</TableCell>
                <TableCell align="right">{holding.quantity}</TableCell>
                <TableCell align="right">{formatCurrency(holding.price)}</TableCell>
                <TableCell align="right">{formatCurrency(holding.value)}</TableCell>
                <TableCell align="right">{formatSigned(holding.dayChange)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
}

function AllocationCard({ portfolio }: { portfolio: Portfolio }) {
  return (
    <Card>
      <CardHeader title="Allocation" />
      <CardContent>
        <Stack spacing={2}>
          {portfolio.allocation.map((slice) => {
            const percent = Math.round(slice.pct * 100);
            return (
              <Stack key={slice.label} spacing={0.5}>
                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                  <Typography variant="body2">{slice.label}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {percent}%
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={percent}
                  aria-label={slice.label}
                  aria-valuetext={`${slice.label} ${percent}%`}
                />
              </Stack>
            );
          })}
        </Stack>
      </CardContent>
    </Card>
  );
}
