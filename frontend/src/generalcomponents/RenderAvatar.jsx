import React, { useState, useEffect } from "react";
import { Avatar } from "@mui/material";
import { getImageUrl } from "../utils/getImageUrl";

const RenderAvatar = React.forwardRef(({ image, localImage, fallbackText = "U", size = 32, sx = {}, alt = "avatar", ...restProps }, ref) => {
  const [imgError, setImgError] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);

    useEffect(() => {
        setImgError(false);

        let url;

        if (localImage) {
            url = URL.createObjectURL(localImage);
            setImageUrl(url);
        } else if (image) {
            setImageUrl(getImageUrl(image));
        } else {
            setImageUrl(null);
        }

        return () => {
            if (url) URL.revokeObjectURL(url);
        };
    }, [image, localImage]);


  if (imageUrl && !imgError) {
    return (
      <Avatar
        ref={ref}
        src={imageUrl}
        alt={alt}
        sx={{ width: size, height: size, fontSize: size * 0.5, ...sx }}
        onError={() => setImgError(true)}
        {...restProps}
      />
    );
  }

  // fallback con iniciales
  const getInitials = (text) => {
    if (!text) return "U";
    const words = text.trim().split(" ");
    if (words.length === 1) return words[0].charAt(0).toUpperCase();
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
  };

  return (
    <Avatar
      ref={ref}
      sx={{ width: size, height: size, bgcolor: "#455a64", fontSize: size * 0.5, ...sx }}
      {...restProps}
    >
      {getInitials(fallbackText)}
    </Avatar>
  );
});

export default RenderAvatar;
