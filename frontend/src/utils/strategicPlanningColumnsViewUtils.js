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
                image_url: project.image_url,
                description: project.description,
            })) || []
        })) || []
    })) || []
});

export const isEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export const getAllAssignedProjectIds = (targets) => {
    const ids = new Set();
    targets.forEach(target => {
        target.programs?.forEach(program => {
            program.operationalProjects?.forEach(project => {
                ids.add(project.id);
            });
        });
    });
    return Array.from(ids);
};

export const buildPayload = (selectedMision, targets) => ({
    mission: selectedMision,
    objectives: targets.map(target => ({
        id: target.id,
        objectiveTitle: target.objectiveTitle,
        indicators: (target.indicators || []).map(ind => ({
            concept: ind.concept,
            amount: ind.amount,
        })),
        programs: (target.programs || []).map(program => ({
            id: program.id,
            programDescription: program.programDescription,
            operationalProjects: (program.operationalProjects || []).map(project => ({
              id: project.id,
              name: project.name,
              image_url: project.image_url,
              description: project.description,
            })),
        })),
    })),
});

export const updateTargetsWithEditedTarget = (targets, updatedTarget) =>
    targets.map(target =>
        target.id === updatedTarget.id ? updatedTarget : target
    );


export const updateTargetsWithNewProgram = (targets, selectedTargetId, programText) => {
    return targets.map(target =>
        target.id === selectedTargetId
            ? {
                ...target,
                programs: [
                    ...(target.programs || []),
                    {
                        id: (target.programs?.length || 0) + 1,
                        programDescription: programText,
                        operationalProjects: []
                    }
                ]
            }
            : target
    );
};

// strategicPlanningColumnsViewUtils.js

export const updateTargetsWithEditedProject = (targets, selectedTargetId, selectedProgramId, updatedProject) => {
  return targets.map(target => {
    if (target.id !== selectedTargetId) return target;

    const updatedPrograms = target.programs.map(program => {
      if (program.id !== selectedProgramId) return program;

      const updatedProjects = (program.operationalProjects || []).map(project =>
        project.id === updatedProject.id ? { ...project, ...updatedProject } : project
      );

      return {
        ...program,
        operationalProjects: updatedProjects,
      };
    });

    return {
      ...target,
      programs: updatedPrograms,
    };
  });
};

export const assignProjectToProgram = (targets, selectedTargetId, selectedProgramId, project) => {
  return targets.map(target => {
    if (target.id !== selectedTargetId) return target;

    const updatedPrograms = target.programs.map(program => {
      if (program.id !== selectedProgramId) return program;

      const newProject = {
        id: project.id,
        name: project.name,
        description: project.description,
        image_url: project.image_url || project.image,
      };

      return {
        ...program,
        operationalProjects: [...(program.operationalProjects || []), newProject],
      };
    });

    return {
      ...target,
      programs: updatedPrograms,
    };
  });
};

export const deleteProjectFromProgram = (targets, selectedTargetId, selectedProgramId, projectId) => {
  return targets.map(target => {
    if (target.id !== selectedTargetId) return target;
    const updatedPrograms = target.programs.map(program => {
      if (program.id !== selectedProgramId) return program;

      const filteredProjects = (program.operationalProjects || []).filter(p => p.id !== projectId);

      return {
        ...program,
        operationalProjects: filteredProjects,
      };
    });
    return {
      ...target,
      programs: updatedPrograms,
    };
  });
};
