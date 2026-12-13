import { Button, Checkbox, FormControlLabel, IconButton, Stack, TextField, Tooltip } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

export function KnownGood() {
  return (
    <Stack spacing={2} sx={{ p: 2, color: 'text.primary', bgcolor: 'background.paper' }}>
      <TextField label="Email" type="email" required />
      <FormControlLabel control={<Checkbox />} label="Remember me" />
      <Tooltip title="Delete">
        <IconButton>
          <DeleteIcon />
        </IconButton>
      </Tooltip>
      <Button variant="contained" color="primary">Sign in</Button>
    </Stack>
  );
}
