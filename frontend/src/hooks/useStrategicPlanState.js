import { useEffect, useRef, useState } from 'react';
import isEqual from 'lodash.isequal';
import {
  buildPayload,
  buildPayloadFromData,
  normalizeTargets,
} from '../utils/strategicPlanningColumnsViewUtils.js';
import { updateStrategicPlan } from "../api/strategicPlans";

export const useStrategicPlanState = ({ data, year, onDirtyChange, onPlanSaved, addToast }) => {
  const [selectedMision, setSelectedMision] = useState(data?.mission || '');
  const [targets, setTargets] = useState(data?.objectives || []);
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const originalDataRef = useRef(null);
  const originalMisionRef = useRef(data?.mission || '');
  const originalTargetsRef = useRef(data?.objectives || []);

  useEffect(() => {
    if (data) {
      originalDataRef.current = buildPayloadFromData(data);
    }
  }, [data]);

  const hasChanges = () => {
    return (
      selectedMision !== originalMisionRef.current ||
      !isEqual(normalizeTargets(targets), normalizeTargets(originalTargetsRef.current))
    );
  };

  useEffect(() => {
    const dirty = hasChanges();
    if (dirty !== isDirty) setIsDirty(dirty);
  }, [selectedMision, targets]);

  useEffect(() => {
    if (onDirtyChange) onDirtyChange(isDirty);
  }, [isDirty]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const currentPayload = buildPayload(selectedMision, targets);
      await updateStrategicPlan(year, currentPayload);

      originalDataRef.current = buildPayloadFromData({
        mission: selectedMision,
        objectives: targets,
      });

      originalMisionRef.current = selectedMision;
      originalTargetsRef.current = normalizeTargets(targets);
      setIsDirty(false);

      onPlanSaved?.(currentPayload);
      addToast({ type: 'success', message: 'Plan estratégico guardado correctamente' });
    } catch (error) {
      const data = error?.response?.data;
      if (data?.message && data.assignedProgramName) {
        const { projectName, assignedProgramName, year } = data;
        addToast({
          type: 'error',
          message: `Error: El proyecto ${projectName} ya está asignado al programa "${assignedProgramName}" del año ${year}`,
        });
      } else {
        addToast({ type: 'error', message: 'Error al guardar. Intente nuevamente más tarde.' });
      }
    } finally {
      setSaving(false);
    }
  };

  const discardChanges = () => {
    if (originalDataRef.current) {
      setSelectedMision(originalDataRef.current.mission || '');
      setTargets(originalDataRef.current.objectives || []);
      originalMisionRef.current = originalDataRef.current.mission || '';
      originalTargetsRef.current = originalDataRef.current.objectives || [];
    } else {
      setSelectedMision('');
      setTargets([]);
      originalMisionRef.current = '';
      originalTargetsRef.current = [];
    }
    setSelectedTarget(null);
    setSelectedProgram(null);
    setIsDirty(false);
    addToast({ type: 'success', message: 'Cambios descartados exitosamente' });
  };

  return {
    selectedMision,
    setSelectedMision,
    targets,
    setTargets,
    selectedTarget,
    setSelectedTarget,
    selectedProgram,
    setSelectedProgram,
    isDirty,
    saving,
    handleSave,
    discardChanges,
  };
};
