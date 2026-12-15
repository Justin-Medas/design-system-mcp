import SearchIcon from "@mui/icons-material/Search";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import Chip from "@mui/material/Chip";
import InputAdornment from "@mui/material/InputAdornment";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";
import { getTransactions, type TransactionPage } from "../api";
import { formatCurrency, formatDate } from "../format";

// Transaction history pattern (specs/09 §2.4). The shell provides the AppBar and the
// main landmark (specs/10 §2), so this screen renders no Container of its own.
const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 300;

type SortOrder = "date-desc" | "date-asc";

export function TransactionsScreen() {
  const [searchText, setSearchText] = useState("");
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState<SortOrder>("date-desc");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<TransactionPage | null>(null);

  // The search applies 300 ms after the last keystroke. The page resets with it, in the same update.
  // Nothing is applied while the debounced text already equals the applied query (for example on mount).
  useEffect(() => {
    if (searchText === q) return;
    const timer = setTimeout(() => {
      setQ(searchText);
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchText, q]);

  useEffect(() => {
    let active = true;
    void getTransactions({ q, from, to, sort, page, pageSize: PAGE_SIZE }).then(
      (response) => {
        if (active) setResult(response.data);
      },
    );
    return () => {
      active = false;
    };
  }, [q, from, to, sort, page]);

  if (result === null) {
    return (
      <Stack spacing={3} aria-busy="true">
        <Skeleton variant="text" width={200} height={48} />
        <Skeleton variant="rectangular" height={480} />
      </Stack>
    );
  }

  const { items, total } = result;

  return (
    <Stack spacing={3} data-testid="screen-ready">
      <Typography variant="h4" component="h1">
        Transactions
      </Typography>
      <Card>
        <CardHeader title="Transaction history" />
        <CardContent>
          <Stack spacing={2}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <TextField
                label="Search transactions"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <TextField
                type="date"
                label="From"
                value={from}
                slotProps={{ inputLabel: { shrink: true } }}
                onChange={(event) => {
                  setFrom(event.target.value);
                  setPage(1);
                }}
              />
              <TextField
                type="date"
                label="To"
                value={to}
                slotProps={{ inputLabel: { shrink: true } }}
                onChange={(event) => {
                  setTo(event.target.value);
                  setPage(1);
                }}
              />
            </Stack>
            <Typography
              variant="body2"
              color="text.secondary"
              aria-live="polite"
            >
              {total === 1 ? "1 transaction" : `${total} transactions`}
            </Typography>
            <TableContainer>
              <Table aria-label="Transactions" size="small">
                <TableHead>
                  <TableRow>
                    <TableCell
                      sortDirection={sort === "date-desc" ? "desc" : "asc"}
                    >
                      <TableSortLabel
                        active
                        direction={sort === "date-desc" ? "desc" : "asc"}
                        onClick={() => {
                          setSort(
                            sort === "date-desc" ? "date-asc" : "date-desc",
                          );
                          setPage(1);
                        }}
                      >
                        Date
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell align="right">Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {items.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4}>
                        No transactions match your filters.
                      </TableCell>
                    </TableRow>
                  )}
                  {items.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>{formatDate(transaction.date)}</TableCell>
                      <TableCell>{transaction.description}</TableCell>
                      <TableCell>
                        <Chip size="small" label={transaction.category} />
                      </TableCell>
                      <TableCell align="right">
                        {transaction.amount > 0
                          ? `+${formatCurrency(transaction.amount)}`
                          : formatCurrency(transaction.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={total}
              page={page - 1}
              rowsPerPage={PAGE_SIZE}
              rowsPerPageOptions={[]}
              onPageChange={(_event, newPage) => setPage(newPage + 1)}
            />
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
