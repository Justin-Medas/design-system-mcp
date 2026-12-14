import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Checkbox from "@mui/material/Checkbox";
import Container from "@mui/material/Container";
import FormControlLabel from "@mui/material/FormControlLabel";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { login } from "../api";

// Login pattern (specs/09 §2.1). The shell is not shown on this screen (specs/10 §2).
export function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<{ message: string } | null>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (error) alertRef.current?.focus();
  }, [error]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await login({ email, password, remember });
    if (result.data.ok) {
      window.location.hash = "#/dashboard";
    } else {
      setError({ message: result.data.message });
    }
  }

  return (
    <Container maxWidth="xs" sx={{ mt: 8 }} data-testid="screen-ready">
      <Card>
        <CardContent>
          <Typography variant="h5" component="h1" gutterBottom>
            Sign in
          </Typography>
          <form onSubmit={(event) => void onSubmit(event)}>
            <Stack spacing={2}>
              {error && (
                <Alert severity="error" role="alert" tabIndex={-1} ref={alertRef}>
                  {error.message}
                </Alert>
              )}
              <TextField
                label="Email"
                type="email"
                autoComplete="email"
                fullWidth
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <TextField
                label="Password"
                type="password"
                autoComplete="current-password"
                fullWidth
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <FormControlLabel
                control={
                  <Checkbox checked={remember} onChange={(event) => setRemember(event.target.checked)} />
                }
                label="Remember me"
              />
              <Button type="submit" variant="contained" fullWidth>
                Sign in
              </Button>
              <Link href="#" variant="body2">
                Forgot password?
              </Link>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
}
