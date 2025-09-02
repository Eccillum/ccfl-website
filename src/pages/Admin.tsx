import React from 'react';
import { Box, Card, CardContent, CardHeader, Typography, Button } from '@mui/material';

const Admin: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>Commissioner Dashboard</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <Card>
          <CardHeader title="Manage Teams" />
          <CardContent>
            <Typography variant="body2">Add/remove teams, update owners, and edit rosters.</Typography>
            <Button sx={{ mt: 1 }} variant="contained">Open</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="Draft Tools" />
          <CardContent>
            <Typography variant="body2">Create draft, manage picks, pause/resume.</Typography>
            <Button sx={{ mt: 1 }} variant="contained">Open</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="News & Announcements" />
          <CardContent>
            <Typography variant="body2">Post league news and pin messages to the home page.</Typography>
            <Button sx={{ mt: 1 }} variant="contained">Open</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="Rules & Settings" />
          <CardContent>
            <Typography variant="body2">Edit bylaws, scoring, and other league settings.</Typography>
            <Button sx={{ mt: 1 }} variant="contained">Open</Button>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default Admin;
