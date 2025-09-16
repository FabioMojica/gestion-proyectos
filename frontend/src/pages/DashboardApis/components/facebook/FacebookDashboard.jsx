import { useEffect } from "react";

const FacebookDashboard = ({project, integration}) => {
    useEffect(()=>{
            try {
    
            } catch (error) {
                
            }
            console.log("proyecto", project)
            console.log("integracion", integration)
        },[integration]);
    return(<div>facebook</div>);
}

export default FacebookDashboard;
