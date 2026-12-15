import type { DbClient } from '../db/pool.js';

export interface EarnedBadgeInfo {
  id: number;
  slug: string;
  title: string;
  description: string;
  icon: string;
}

export async function evaluateAndAwardBadges(
  db: DbClient,
  userId: number
): Promise<EarnedBadgeInfo[]> {
  const [
    userRes,
    levelsRes,
    perfectRes,
    unit1Res,
    workoutsRes,
    guidedRes,
    allBadgesRes,
    earnedRes,
  ] = await Promise.all([
    db.query<{ xp: number; streak_count: number }>(
      `SELECT xp, streak_count FROM users WHERE id = $1`,
      [userId]
    ),
    db.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM user_progress WHERE user_id = $1 AND completed = TRUE`,
      [userId]
    ),
    db.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM user_progress WHERE user_id = $1 AND best_accuracy = 100`,
      [userId]
    ),
    db.query<{ total: string; completed: string }>(
      `SELECT COUNT(l.id)::text AS total,
              COUNT(up.id) FILTER (WHERE up.completed = TRUE)::text AS completed
       FROM levels l
       JOIN units u ON u.id = l.unit_id
       LEFT JOIN user_progress up ON up.level_id = l.id AND up.user_id = $1
       WHERE u.order_index = 1`,
      [userId]
    ),
    db.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM workout_logs WHERE user_id = $1`,
      [userId]
    ),
    db.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM workout_logs wl
       JOIN exercises e ON e.id = wl.exercise_id
       WHERE wl.user_id = $1 AND e.category IN ('warmup', 'cooldown')`,
      [userId]
    ),
    db.query<{
      id: number;
      slug: string;
      title: string;
      description: string;
      icon: string;
      criteria_type: string;
      criteria_value: number;
    }>(`SELECT id, slug, title, description, icon, criteria_type, criteria_value FROM badges`),
    db.query<{ badge_id: number }>(`SELECT badge_id FROM user_badges WHERE user_id = $1`, [userId]),
  ]);

  const user = userRes.rows[0];
  if (!user) return [];

  const earnedSet = new Set(earnedRes.rows.map((r) => r.badge_id));
  const completedLevels = Number(levelsRes.rows[0]?.count ?? '0');
  const perfectLessons = Number(perfectRes.rows[0]?.count ?? '0');
  const unit1Total = Number(unit1Res.rows[0]?.total ?? '0');
  const unit1Completed = Number(unit1Res.rows[0]?.completed ?? '0');
  const workoutsLogged = Number(workoutsRes.rows[0]?.count ?? '0');
  const guidedLogged = Number(guidedRes.rows[0]?.count ?? '0');

  const newlyEarned: EarnedBadgeInfo[] = [];

  for (const badge of allBadgesRes.rows) {
    if (earnedSet.has(badge.id)) continue;

    let qualified = false;
    switch (badge.criteria_type) {
      case 'levels_completed':
        qualified = completedLevels >= badge.criteria_value;
        break;
      case 'perfect_lessons':
        qualified = perfectLessons >= badge.criteria_value;
        break;
      case 'unit_completed':
        qualified = unit1Total > 0 && unit1Completed >= unit1Total;
        break;
      case 'streak_days':
        qualified = user.streak_count >= badge.criteria_value;
        break;
      case 'guided_completed':
        qualified = guidedLogged >= badge.criteria_value;
        break;
      case 'workouts_logged':
        qualified = workoutsLogged >= badge.criteria_value;
        break;
      case 'total_xp':
        qualified = user.xp >= badge.criteria_value;
        break;
    }

    if (qualified) {
      await db.query(
        `INSERT INTO user_badges (user_id, badge_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [userId, badge.id]
      );
      newlyEarned.push({
        id: badge.id,
        slug: badge.slug,
        title: badge.title,
        description: badge.description,
        icon: badge.icon,
      });
    }
  }

  return newlyEarned;
}
