import React, { useState, useRef } from "react";
import "./RegisterProyectPage.css";

const RegisterProyectPage = () => {
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  
  const inputRef = useRef(null); // Creamos una referencia para el input de la imagen

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(URL.createObjectURL(file));
    }
  };

  const handleReset = () => {
    setProjectName("");
    setDescription("");
    setImage(null);
    inputRef.current.value = ""; // Limpiar el input de la imagen
  };

  const isFormValid = projectName.trim() !== "" && description.trim() !== "" && image !== null;

  return (
    <div className="register-container">
      <h2>Registrar Nuevo Proyecto</h2>
      
      <div className="form-group">
        <label>Nombre del Proyecto <span className="required">* </span></label>
        <input 
          type="text" 
          value={projectName} 
          onChange={(e) => setProjectName(e.target.value)} 
          placeholder="Ingrese el nombre del proyecto" 
        />
      </div>

      <div className="form-group">
        <label>Descripción <span className="required">* </span></label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ingrese una descripción del proyecto"
        />
      </div>

      <div className="form-group">
        <label>Imagen del Proyecto  <span className="required">* </span></label>
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleImageChange} 
          ref={inputRef} // Asignamos la referencia al input de la imagen
        />
        {image && <img src={image} alt="Vista previa" className="preview-image" />}
      </div>

      <div className="buttons">
        <button className="reset-btn" onClick={handleReset}>Borrar Todo</button>
        <button className="submit-btn" disabled={!isFormValid}>
          Registrar Nuevo Proyecto
        </button>
      </div>
    </div>
  );
};

export default RegisterProyectPage;
