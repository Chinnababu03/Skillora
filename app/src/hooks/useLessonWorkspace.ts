import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import {
  DexieCurriculumRepository,
  DexieNotesRepository,
} from '../data/repositories/dexieRepositories';
import type { Course, Lesson, Module, Note, Resource, Task } from '../domain/entities';
import type { LessonInput, NoteInput, ResourceInput, TaskInput } from '../domain/validation';

export function useLessonWorkspace(lessonId: string | undefined) {
  const { db, status: dbStatus } = useDatabase();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [stage, setStage] = useState<Module | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!db || !lessonId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const repo = new DexieCurriculumRepository(db);
    const notesRepo = new DexieNotesRepository(db);

    const lessonRes = await repo.getLesson(lessonId);
    if (!lessonRes.ok) {
      setError(lessonRes.error);
      setLoading(false);
      return;
    }
    if (!lessonRes.data) {
      setLesson(null);
      setError('Lesson not found.');
      setLoading(false);
      return;
    }

    const foundLesson = lessonRes.data;
    const [stageRes, tasksRes, resourcesRes, notesRes] = await Promise.all([
      repo.getModule(foundLesson.moduleId),
      repo.listTasks('lesson', foundLesson.id),
      repo.listResources('lesson', foundLesson.id),
      notesRepo.listNotes('lesson', foundLesson.id),
    ]);

    const foundStage = stageRes.ok ? stageRes.data : null;
    const courseRes = foundStage ? await repo.getCourse(foundStage.courseId) : null;

    setLesson(foundLesson);
    setStage(foundStage);
    setCourse(courseRes && courseRes.ok ? courseRes.data : null);
    setTasks(tasksRes.ok ? tasksRes.data : []);
    setResources(resourcesRes.ok ? resourcesRes.data : []);
    setNotes(notesRes.ok ? notesRes.data : []);
    setError(null);
    setLoading(false);
  }, [db, lessonId]);

  useEffect(() => {
    if (dbStatus === 'ready') {
      void load();
    } else if (dbStatus === 'error') {
      setLoading(false);
    }
  }, [dbStatus, load]);

  const updateLesson = useCallback(
    async (patch: Partial<LessonInput>): Promise<{ ok: boolean; error?: string }> => {
      if (!db || !lessonId) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).updateLesson(lessonId, patch);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, lessonId, load]
  );

  const createTask = useCallback(
    async (input: TaskInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).createTask(input);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const updateTask = useCallback(
    async (id: string, patch: Partial<TaskInput>): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).updateTask(id, patch);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const archiveTask = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).archiveTask(id);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const createResource = useCallback(
    async (input: ResourceInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).createResource(input);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const verifyResource = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).verifyResource(id);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const archiveResource = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).archiveResource(id);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const createNote = useCallback(
    async (input: NoteInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieNotesRepository(db).createNote(input);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const updateNote = useCallback(
    async (id: string, patch: Partial<NoteInput>): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieNotesRepository(db).updateNote(id, patch);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const archiveNote = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieNotesRepository(db).archiveNote(id);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  return {
    lesson,
    stage,
    course,
    tasks,
    resources,
    notes,
    loading,
    error,
    refetch: load,
    updateLesson,
    createTask,
    updateTask,
    archiveTask,
    createResource,
    verifyResource,
    archiveResource,
    createNote,
    updateNote,
    archiveNote,
  };
}
