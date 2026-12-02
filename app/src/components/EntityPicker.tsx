import { useEffect, useState } from 'react';
import { Select } from './ui';
import { useDatabase } from '../data/db/databaseContext';
import type { EntityType } from '../domain/enums';

export interface EntityTarget {
  entityType: EntityType;
  entityId: string;
}

interface EntityOption {
  value: string;
  label: string;
  entityType: EntityType;
  entityId: string;
}

export function EntityPicker({
  label = 'Link to (optional)',
  value,
  onChange,
  standaloneId = 'standalone',
  standaloneType = 'course',
}: {
  label?: string;
  value: EntityTarget;
  onChange: (next: EntityTarget) => void;
  standaloneId?: string;
  standaloneType?: EntityType;
}) {
  const { db } = useDatabase();
  const [options, setOptions] = useState<EntityOption[]>([
    {
      value: `${standaloneType}:${standaloneId}`,
      label: 'Standalone (no specific course/lesson)',
      entityType: standaloneType,
      entityId: standaloneId,
    },
  ]);

  useEffect(() => {
    if (!db) return;
    let cancelled = false;
    async function load() {
      const [journeys, courses, lessons] = await Promise.all([
        db!.learningPaths.filter((j) => !j.archivedAt).toArray(),
        db!.courses.filter((c) => !c.archivedAt).toArray(),
        db!.lessons.filter((l) => !l.archivedAt).toArray(),
      ]);
      if (cancelled) return;
      const list: EntityOption[] = [
        {
          value: `${standaloneType}:${standaloneId}`,
          label: 'Standalone (no specific course/lesson)',
          entityType: standaloneType,
          entityId: standaloneId,
        },
        ...journeys.map((j) => ({
          value: `learningPath:${j.id}`,
          label: `Roadmap: ${j.title}`,
          entityType: 'learningPath' as const,
          entityId: j.id,
        })),
        ...courses.map((c) => ({
          value: `course:${c.id}`,
          label: `Course: ${c.title}`,
          entityType: 'course' as const,
          entityId: c.id,
        })),
        ...lessons.map((l) => ({
          value: `lesson:${l.id}`,
          label: `Lesson: ${l.title}`,
          entityType: 'lesson' as const,
          entityId: l.id,
        })),
      ];
      setOptions(list);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [db, standaloneId, standaloneType]);

  const currentVal = `${value.entityType}:${value.entityId}`;

  return (
    <Select
      label={label}
      value={options.some((o) => o.value === currentVal) ? currentVal : options[0].value}
      onChange={(e) => {
        const picked = options.find((o) => o.value === e.target.value);
        if (picked) {
          onChange({ entityType: picked.entityType, entityId: picked.entityId });
        }
      }}
      options={options.map((o) => ({ value: o.value, label: o.label }))}
    />
  );
}
