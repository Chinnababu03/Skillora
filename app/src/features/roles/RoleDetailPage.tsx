import { ArrowLeft, Award, Briefcase, ChevronRight, Compass } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { EmptyState } from '../../components/EmptyState';
import { Badge, statusToBadgeVariant } from '../../components/ui';
import { useDatabase } from '../../data/db/databaseContext';
import type { LearningPath, Role, Skill, SkillAssessment } from '../../domain/entities';

export function RoleDetailPage() {
  const { roleId } = useParams();
  const { db } = useDatabase();
  const [role, setRole] = useState<Role | null>(null);
  const [linkedRoadmaps, setLinkedRoadmaps] = useState<LearningPath[]>([]);
  const [skillsWithLatest, setSkillsWithLatest] = useState<
    Array<{ skill: Skill; latest: SkillAssessment | null }>
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!db || !roleId) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      const [foundRole, paths, skills, assessments] = await Promise.all([
        db!.roles.get(roleId!),
        db!.learningPaths.filter((p) => !p.archivedAt).toArray(),
        db!.skills.filter((s) => !s.archivedAt).toArray(),
        db!.skillAssessments.toArray(),
      ]);
      if (cancelled) return;
      setRole(foundRole && !foundRole.archivedAt ? foundRole : null);
      setLinkedRoadmaps(paths.filter((p) => p.roleIds.includes(roleId!)));

      const latestMap = new Map<string, SkillAssessment>();
      for (const a of assessments) {
        const prev = latestMap.get(a.skillId);
        if (!prev || a.assessedAt > prev.assessedAt) {
          latestMap.set(a.skillId, a);
        }
      }
      setSkillsWithLatest(
        skills.map((skill) => ({ skill, latest: latestMap.get(skill.id) ?? null }))
      );
      setLoading(false);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [db, roleId]);

  if (loading) {
    return <div className="h-44 animate-pulse rounded-2xl border border-border bg-surface" />;
  }

  if (!role) {
    return (
      <EmptyState
        icon={<Briefcase className="h-5 w-5" />}
        title="Career Track not found"
        description="This role may have been archived or removed."
        actions={
          <Link
            to="/roles"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Career Tracks
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-text-muted">
        <Link to="/roles" className="inline-flex items-center gap-1 hover:text-text">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Career Tracks
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-text">{role.name}</span>
      </nav>

      <header className="rounded-xl border border-border bg-surface p-6 shadow-(--shadow-card)">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-display text-xl font-bold text-text">{role.name}</h2>
          <Badge label={role.status} variant={statusToBadgeVariant(role.status)} />
          {role.targetLevel ? (
            <Badge label={`Target: ${role.targetLevel}`} variant="active" />
          ) : null}
        </div>
        {role.description ? (
          <p className="mt-2 max-w-3xl text-sm text-text-muted">{role.description}</p>
        ) : null}
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Linked Roadmaps */}
        <section className="space-y-3 lg:col-span-6" aria-labelledby="role-roadmaps-heading">
          <div className="flex items-center justify-between">
            <h3 id="role-roadmaps-heading" className="font-display text-base font-bold text-text">
              Linked Roadmaps ({linkedRoadmaps.length})
            </h3>
            <Link to="/journeys" className="text-xs font-semibold text-primary hover:underline">
              All Roadmaps
            </Link>
          </div>
          {linkedRoadmaps.length === 0 ? (
            <p className="rounded-xl border border-border bg-surface p-5 text-sm text-text-muted">
              No roadmaps linked to this career track yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {linkedRoadmaps.map((rm) => (
                <li key={rm.id}>
                  <Link
                    to={`/journeys/${rm.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4 shadow-(--shadow-card) transition-colors hover:border-primary"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-text">
                        {rm.title}
                      </p>
                      <p className="truncate text-xs text-text-muted">{rm.goal}</p>
                    </div>
                    <Compass className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Skill Gap Map */}
        <section className="space-y-3 lg:col-span-6" aria-labelledby="skill-gap-heading">
          <div className="flex items-center justify-between">
            <h3 id="skill-gap-heading" className="font-display text-base font-bold text-text">
              Skill Gap Map
            </h3>
            <Link to="/skills" className="text-xs font-semibold text-primary hover:underline">
              Assess Skills
            </Link>
          </div>
          {skillsWithLatest.length === 0 ? (
            <p className="rounded-xl border border-border bg-surface p-5 text-sm text-text-muted">
              Add skills in Skills &amp; Proficiency to compare your evidenced level against this
              role.
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-xl border border-border bg-surface shadow-(--shadow-card)">
              {skillsWithLatest.map(({ skill, latest }) => (
                <li key={skill.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Award className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text">{skill.name}</p>
                      {skill.category ? (
                        <p className="text-xs text-text-muted">{skill.category}</p>
                      ) : null}
                    </div>
                  </div>
                  <Badge
                    label={latest ? latest.proficiencyLevel : 'gap · unassessed'}
                    variant={
                      latest?.proficiencyLevel === 'advanced' ||
                      latest?.proficiencyLevel === 'proficient'
                        ? 'completed'
                        : latest
                          ? 'active'
                          : 'paused'
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
