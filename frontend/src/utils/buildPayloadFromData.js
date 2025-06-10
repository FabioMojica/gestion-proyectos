export const buildPayloadFromData = (data) => ({
    mission: data?.mission || '',
    objectives: data?.objectives?.map(target => ({
        id: target.id,
        objectiveTitle: target.objectiveTitle,
        indicators: target.indicators,
        programs: target.programs?.map(program => ({
            id: program.id,
            programDescription: program.programDescription,
            operationalProjects: program.operationalProjects?.map(project => ({
                id: project.id,
                name: project.name,
                image: project.image_url,
                description: project.description,
            })) || []
        })) || []
    })) || []
});