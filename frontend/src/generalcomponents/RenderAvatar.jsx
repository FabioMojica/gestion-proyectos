// import React, { useState, useEffect } from "react";
// import { Avatar } from "@mui/material";
// import { getImageUrl } from "../utils/getImageUrl";

// const RenderAvatar = React.forwardRef(({ image, localImage, fallbackText = "U", size = 32, type = 'unknown', sx = {}, alt = "avatar", ...restProps }, ref) => {
//   const [imgError, setImgError] = useState(false);
//   const [imageUrl, setImageUrl] = useState(null);

//   // useEffect(() => {
//   //   setImgError(false);

//   //   let url;

//   //   if (localImage) {
//   //     url = URL.createObjectURL(localImage);
//   //     setImageUrl(url);
//   //   } else if (image) {
//   //     setImageUrl(getImageUrl(image));
//   //   } else {
//   //     setImageUrl(null);
//   //   }

//   //   return () => {
//   //     if (url) URL.revokeObjectURL(url);
//   //   };
//   // }, [image, localImage]);

//   useEffect(() => {
//     setImgError(false);
//     let url = null;

//     if (localImage) {
//       url = URL.createObjectURL(localImage);
//       setImageUrl(url);
//     } else if (image) {
//       // ✅ Detectar si image es un blob (preview local)
//       if (typeof image === 'string' && image.startsWith('blob:')) {
//         setImageUrl(image);
//       } else {
//         setImageUrl(getImageUrl(image));
//       }
//     } else {
//       setImageUrl(null);
//     }

//     return () => {
//       if (url) URL.revokeObjectURL(url);
//     };
//   }, [image, localImage]);


//   if (imageUrl && !imgError) {
//     return (
//       <Avatar
//         ref={ref}
//         src={imageUrl}
//         alt={alt}
//         sx={{ width: size, height: size, fontSize: size * 0.5, ...sx }}
//         onError={() => setImgError(true)}
//         {...restProps}
//       />
//     );
//   }

//   // fallback con iniciales
//   // const getInitials = (text) => {
//   //   if (!text) return "U";
//   //   const words = text.trim().split(" ");
//   //   if (words.length === 1) return words[0].charAt(0).toUpperCase();
//   //   return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
//   // };

//   // const getInitials = (text) => {
//   //   if (!text || typeof text !== 'string') return "U";

//   //   const words = text.trim().split(" ").filter(Boolean); // eliminar espacios vacíos

//   //   if (words.length >= 2) {
//   //     return (words[0][0] + words[1][0]).toUpperCase();
//   //   }

//   //   if (words.length === 1 && words[0].length > 0) {
//   //     return words[0][0].toUpperCase();
//   //   }

//   //   return "U";
//   // };

//   const getInitials = () => {
//   if (type === 'user') {
//     if (!fallbackText || typeof fallbackText !== 'string') return 'U';

//     const words = fallbackText.trim().split(/\s+/); // divide por cualquier espacio

//     const firstNameInitial = words[0]?.[0] || '';
//     const lastNameInitial = words.length > 1 ? words[words.length - 1][0] : '';

//     if (firstNameInitial && lastNameInitial) {
//       return (firstNameInitial + lastNameInitial).toUpperCase();
//     }

//     if (firstNameInitial) {
//       return firstNameInitial.toUpperCase();
//     }

//     return 'U';
//   }

//   if (type === 'project') {
//     if (fallbackText && typeof fallbackText === 'string') {
//       return fallbackText.trim()[0]?.toUpperCase() || 'P';
//     }
//     return 'P';
//   }

//   return '?';
// };


//   return (
//     <Avatar
//       ref={ref}
//       sx={{ width: size, height: size, bgcolor: "#455a64", fontSize: size * 0.5, ...sx }}
//       {...restProps}
//     >
//       {getInitials()}
//     </Avatar>
//   );
// });

// export default RenderAvatar;

import React, { useState, useEffect } from "react";
import { Avatar } from "@mui/material";
import { getImageUrl } from "../utils/getImageUrl";

const RenderAvatar = React.forwardRef(({
  image,
  localImage,
  firstName = "",
  lastName = "",
  fallbackText = "U",
  size = 32,
  type = 'unknown',
  sx = {},
  alt = "avatar",
  ...restProps
}, ref) => {
  const [imgError, setImgError] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);

  useEffect(() => {
    setImgError(false);
    let url = null;

    if (localImage) {
      url = URL.createObjectURL(localImage);
      setImageUrl(url);
    } else if (image) {
      if (typeof image === 'string' && image.startsWith('blob:')) {
        setImageUrl(image);
      } else {
        setImageUrl(getImageUrl(image));
      }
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

  // Función para obtener iniciales según tipo
  const getInitials = () => {
    if (type === 'user') {
      const firstInitial = firstName.trim()[0]?.toUpperCase() || '';
      const lastInitial = lastName.trim()[0]?.toUpperCase() || '';
      if (firstInitial && lastInitial) {
        return firstInitial + lastInitial;
      }
      if (firstInitial) return firstInitial;
      return 'U';
    }

    if (type === 'project') {
      if (fallbackText && typeof fallbackText === 'string' && fallbackText.length > 0) {
        return fallbackText.trim()[0].toUpperCase();
      }
      return 'P';
    }

    return '?';
  };

  return (
    <Avatar
      ref={ref}
      sx={{ width: size, height: size, bgcolor: "#455a64", fontSize: size * 0.5, ...sx }}
      {...restProps}
    >
      {getInitials()}
    </Avatar>
  );
});

export default RenderAvatar;

