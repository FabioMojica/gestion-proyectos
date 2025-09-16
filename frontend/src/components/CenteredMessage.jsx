import { Box, Typography, Button } from "@mui/material";


const CenteredMessage = ({
  icon = null,
  text,
  buttonText = null,
  onButtonClick = null,
  minHeight = "80vh",
  gap = 2,
}) => (
  <Box
    display="flex"
    flexDirection="column"
    justifyContent="center"
    alignItems="center"
    minHeight={minHeight}
    gap={gap}
  >
    {icon}
    <Typography variant="h6" color="text.secondary" align="center">
      {text}
    </Typography>
    {buttonText && onButtonClick && (
      <Button variant="contained" color="primary" onClick={onButtonClick}>
        {buttonText}
      </Button>
    )}
  </Box>
);

export default CenteredMessage;