import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useEffect, useId, useState } from "react";
import { getAccounts, type Account } from "../api";
import { formatCurrency } from "../format";

// Account overview pattern (specs/09 §2.2). The shell provides the AppBar and the
// main landmark (specs/10 §2), so this screen renders no Container of its own.
export function AccountsScreen() {
  const [accounts, setAccounts] = useState<Account[] | null>(null);

  useEffect(() => {
    let active = true;
    void getAccounts().then((result) => {
      if (active) setAccounts(result.data);
    });
    return () => {
      active = false;
    };
  }, []);

  if (accounts === null) {
    return (
      <Stack spacing={3} aria-busy="true">
        <Skeleton variant="text" width={200} height={48} />
        <Skeleton variant="text" width={260} height={32} />
        <Skeleton variant="rectangular" height={180} />
        <Skeleton variant="rectangular" height={180} />
      </Stack>
    );
  }

  const total = accounts.reduce((sum, account) => sum + account.balance, 0);

  return (
    <Stack spacing={3} data-testid="screen-ready">
      <Typography variant="h4" component="h1">
        Accounts
      </Typography>
      <Typography variant="h6" component="p">
        Total balance: {formatCurrency(total)}
      </Typography>
      <Grid container spacing={2}>
        {accounts.map((account) => (
          <Grid key={account.mask} size={{ xs: 12, md: 6 }}>
            <AccountCard account={account} />
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}

function AccountCard({ account }: { account: Account }) {
  const titleId = useId();
  const last4 = account.mask.slice(-4);

  return (
    <Card component="article" aria-labelledby={titleId} sx={{ height: "100%" }}>
      <CardContent>
        <Typography variant="h5" component="h2" id={titleId}>
          {account.name}
        </Typography>
        <Typography variant="body2" color="text.secondary" role="img" aria-label={`Account ending in ${last4}`}>
          {account.mask}
        </Typography>
        <Typography variant="h4" component="p" sx={{ mt: 2 }}>
          {formatCurrency(account.balance)}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Available balance
        </Typography>
        <Typography variant="body1" component="p">
          {formatCurrency(account.available)}
        </Typography>
      </CardContent>
      <Divider />
      <CardActions>
        <Button
          size="small"
          aria-label={`View details for ${account.name}`}
          onClick={() => {
            window.location.hash = "#/transactions";
          }}
        >
          View details
        </Button>
        <Button size="small" aria-label={`Transfer from ${account.name}`}>
          Transfer
        </Button>
      </CardActions>
    </Card>
  );
}
