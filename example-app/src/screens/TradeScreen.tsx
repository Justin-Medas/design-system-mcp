import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Divider from "@mui/material/Divider";
import FormControl from "@mui/material/FormControl";
import InputAdornment from "@mui/material/InputAdornment";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { useEffect, useRef, useState } from "react";
import { postOrder } from "../api";
import { formatCurrency } from "../format";

type Side = "Buy" | "Sell";
type OrderType = "Market" | "Limit" | "Stop";
type Field = "symbol" | "quantity" | "price";

// Trade entry pattern (specs/09 §2.3). The shell provides the AppBar and the main landmark (specs/10 §2).
export function TradeScreen() {
  const [step, setStep] = useState<1 | 2>(1);
  const [symbol, setSymbol] = useState("");
  const [side, setSide] = useState<Side>("Buy");
  const [quantity, setQuantity] = useState("");
  const [type, setType] = useState<OrderType>("Market");
  const [price, setPrice] = useState("");
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [orderId, setOrderId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (orderId) alertRef.current?.focus();
  }, [orderId]);

  const needsPrice = type === "Limit" || type === "Stop";
  const errors = validate(symbol, quantity, needsPrice ? price : null);
  const valid = Object.values(errors).every((error) => error === null);
  const shown = (field: Field) => (touched[field] ? errors[field] : null);
  const touch = (field: Field) => setTouched((current) => ({ ...current, [field]: true }));

  const total = !needsPrice
    ? "Market price at execution"
    : errors.quantity === null && errors.price === null
      ? formatCurrency(Number(quantity) * Number(price))
      : "not available";

  async function placeOrder() {
    setSubmitError(null);
    const result = await postOrder({
      symbol,
      side,
      quantity: Number(quantity),
      type,
      ...(needsPrice ? { price: Number(price) } : {}),
    });
    if (result.status === 201 && "id" in result.data) {
      setOrderId(result.data.id);
    } else {
      setSubmitError("message" in result.data ? result.data.message : "The order could not be placed.");
    }
  }

  return (
    <Stack spacing={3} data-testid="screen-ready">
      <Typography variant="h4" component="h1">
        Trade
      </Typography>
      <Stepper activeStep={step - 1}>
        <Step>
          <StepLabel>Order details</StepLabel>
        </Step>
        <Step>
          <StepLabel>Review</StepLabel>
        </Step>
      </Stepper>
      {orderId && (
        <Alert severity="success" ref={alertRef} tabIndex={-1}>
          Order {orderId} placed.
        </Alert>
      )}
      {submitError && <Alert severity="error">{submitError}</Alert>}
      <Card>
        <CardContent>
          {step === 1 ? (
            <Stack spacing={2}>
              <TextField
                label="Symbol"
                value={symbol}
                onChange={(event) => setSymbol(event.target.value.toUpperCase())}
                onBlur={() => touch("symbol")}
                error={shown("symbol") !== null}
                helperText={shown("symbol") ?? undefined}
              />
              <ToggleButtonGroup
                exclusive
                aria-label="Order side"
                value={side}
                onChange={(_event, value: Side | null) => {
                  if (value) setSide(value);
                }}
              >
                <ToggleButton value="Buy">Buy</ToggleButton>
                <ToggleButton value="Sell">Sell</ToggleButton>
              </ToggleButtonGroup>
              <TextField
                label="Quantity"
                type="number"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                onBlur={() => touch("quantity")}
                error={shown("quantity") !== null}
                helperText={shown("quantity") ?? undefined}
                slotProps={{ htmlInput: { min: 1, inputMode: "numeric" } }}
              />
              <FormControl>
                <InputLabel id="order-type-label">Order type</InputLabel>
                <Select
                  labelId="order-type-label"
                  label="Order type"
                  value={type}
                  onChange={(event) => setType(event.target.value)}
                >
                  <MenuItem value="Market">Market</MenuItem>
                  <MenuItem value="Limit">Limit</MenuItem>
                  <MenuItem value="Stop">Stop</MenuItem>
                </Select>
              </FormControl>
              {needsPrice && (
                <TextField
                  label={`${type} price (USD)`}
                  type="number"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  onBlur={() => touch("price")}
                  error={shown("price") !== null}
                  helperText={shown("price") ?? undefined}
                  slotProps={{
                    input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
                    htmlInput: { inputMode: "decimal" },
                  }}
                />
              )}
              <Typography variant="body2" color="text.secondary">
                Estimated total: {total}
              </Typography>
              <Divider />
              <Button variant="contained" disabled={!valid} onClick={() => setStep(2)}>
                Review order
              </Button>
            </Stack>
          ) : (
            <Stack spacing={2}>
              <Typography>Symbol: {symbol}</Typography>
              <Typography>Order side: {side}</Typography>
              <Typography>Quantity: {quantity}</Typography>
              <Typography>Order type: {type}</Typography>
              {needsPrice && <Typography>Price: {formatCurrency(Number(price))}</Typography>}
              <Typography>Estimated total: {total}</Typography>
              <Divider />
              <Stack direction="row" spacing={2}>
                <Button variant="outlined" onClick={() => setStep(1)}>
                  Edit
                </Button>
                <Button variant="contained" disabled={orderId !== null} onClick={() => void placeOrder()}>
                  Place order
                </Button>
              </Stack>
            </Stack>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}

function validate(symbol: string, quantity: string, price: string | null): Record<Field, string | null> {
  const count = Number(quantity);
  return {
    symbol: symbol.trim() === "" ? "Enter a symbol." : null,
    quantity: quantity.trim() !== "" && Number.isInteger(count) && count >= 1 ? null : "Quantity must be at least 1.",
    price: price === null || Number(price) > 0 ? null : "Enter a price greater than 0.",
  };
}
