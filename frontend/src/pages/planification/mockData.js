const mockData = {
    misionTexto: "Incrementar la eficiencia operativa de la organización y optimizar los recursos disponibles para alcanzar los objetivos estratégicos establecidos a largo plazo.",
    objetivos: [
        {
            id: 1,
            objetivoTexto: "Mejorar la calidad del servicio al cliente",
            indicadores: [
                { id: 1, texto: "Satisfacción del cliente" },
                { id: 2, texto: "Tiempo de respuesta al cliente" },
                { id: 3, texto: "Tasa de retención de clientes" }
            ],
            programas: [
                {
                    id: 1,
                    programaTexto: "Optimización del proceso de atención al cliente",
                    proyectos: [
                        { id: 1, proyectoTexto: "Implementación de un sistema de tickets de soporte" },
                        { id: 2, proyectoTexto: "Entrenamiento del personal de atención" }
                    ]
                },
                {
                    id: 2,
                    programaTexto: "Mejorar la comunicación con los clientes",
                    proyectos: [
                        { id: 3, proyectoTexto: "Desarrollo de un portal web de atención al cliente" },
                        { id: 4, proyectoTexto: "Implementación de un chatbot para atención automatizada" }
                    ]
                }
            ]
        },
        {
            id: 2,
            objetivoTexto: "Reducir los costos operativos",
            indicadores: [
                { id: 4, texto: "Costo por unidad producida" },
                { id: 5, texto: "Reducción de costos administrativos" }
            ],
            programas: [
                {
                    id: 3,
                    programaTexto: "Eficiencia en el uso de recursos",
                    proyectos: [
                        { id: 5, proyectoTexto: "Optimización del consumo de energía en las instalaciones" },
                        { id: 6, proyectoTexto: "Automatización de procesos administrativos" }
                    ]
                }
            ]
        },
        {
            id: 3,
            objetivoTexto: "N obj",
            indicadores: [
                { id: 4, texto: "Costo por unidad producida" },
                { id: 5, texto: "Reducción de costos administrativos" }
            ],
            programas: [
                {
                    id: 4,
                    programaTexto: "Eficiencia en el uso de recursos",
                    proyectos: [
                        { id: 7, proyectoTexto: "Optimización del consumo de energía en las instalaciones" },
                        { id: 8, proyectoTexto: "Automatización de procesos administrativos" }
                    ]
                }
            ]
        }
    ]
};

export default mockData;