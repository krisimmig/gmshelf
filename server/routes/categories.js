import { Router } from 'express';
import { getDb } from '../db.js';

const router = Router();

export const KNOWN_SYSTEMS = [
  'D&D 5e',
  'D&D 2024',
  'Pathfinder 2e',
  'Pathfinder 1e',
  'System-Agnostic',
  'Multi-System',
  'Call of Cthulhu',
  'Daggerheart',
  'Shadowdark / OSR',
  'OSRIC (AD&D)',
  'Lancer',
  'Starfinder',
  'Traveller',
  'Twilight: 2000',
];

router.get('/', (_req, res) => {
  const db = getDb();
  const categories = db.prepare(`
    SELECT
      c.id,
      c.slug,
      c.name,
      c.description,
      c.icon,
      c.sort_order,
      COUNT(a.id) AS app_count
    FROM categories c
    LEFT JOIN app_categories ac ON ac.category_id = c.id
    LEFT JOIN apps a ON a.id = ac.app_id AND a.review_status = 'published'
    GROUP BY c.id
    ORDER BY c.sort_order ASC, c.name ASC
  `).all();

  const appSystemRows = db.prepare(`SELECT systems FROM apps WHERE review_status = 'published'`).all();
  const counts = new Map();
  for (const row of appSystemRows) {
    try {
      const list = JSON.parse(row.systems || '[]');
      if (Array.isArray(list)) {
        for (const s of list) {
          counts.set(s, (counts.get(s) || 0) + 1);
        }
      }
    } catch {
      // ignore malformed JSON
    }
  }

  const orderedNames = [
    ...KNOWN_SYSTEMS,
    ...[...counts.keys()].filter((k) => !KNOWN_SYSTEMS.includes(k)).sort(),
  ];

  const systems = orderedNames
    .map((name) => ({ name, app_count: counts.get(name) || 0 }))
    .filter((s) => s.app_count > 0 || KNOWN_SYSTEMS.includes(s.name));

  res.json({ categories, systems });
});

export default router;
