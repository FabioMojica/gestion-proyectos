import { Box, Tooltip } from '@mui/material';
import styles from './styles/IconCircle.module.css';

const IconCircle = ({ icon: Icon, tooltip, color }) => (
  <Tooltip title={tooltip} arrow>
    <Box
      className={styles.iconCircle}
      style={{ backgroundColor: color || '#1976d2' }}
    >
      <Icon />
    </Box>
  </Tooltip>
);

export default IconCircle;
