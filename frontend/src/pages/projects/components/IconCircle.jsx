import { Box, Tooltip } from '@mui/material';

const IconCircle = ({ icon: Icon, tooltip, color }) => (
  <Tooltip title={tooltip} arrow>
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: '50%',
        backgroundColor: color || '#1976d2',
        color: 'white',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        cursor: 'pointer',
        boxShadow: 2,
        userSelect: 'none',
      }}
    >
      <Icon />
    </Box>
  </Tooltip>
);

export default IconCircle;