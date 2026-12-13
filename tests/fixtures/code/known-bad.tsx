import { Button, TextField, IconButton, Box, Buton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

export function KnownBad() {
  return (
    <Box sx={{ color: '#1976d2', padding: '16px' }}>
      <Button variant="big" colour="primary">Buy</Button>
      <TextField />
      <IconButton>
        <DeleteIcon />
      </IconButton>
    </Box>
  );
}
