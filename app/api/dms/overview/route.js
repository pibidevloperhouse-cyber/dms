import { NextResponse } from 'next/server';
import { db } from '@/db';
import { dmsProjects, dmsDeals, dmsTeasers } from '@/db/schema';
import { eq, inArray } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get('companyId');
    const userId = searchParams.get('userId');
    const role = searchParams.get('role');

    // Run independent queries in parallel and select only needed columns
    const teasersPromise = db
      .select({ id: dmsTeasers.id })
      .from(dmsTeasers)
      .where(eq(dmsTeasers.status, 'active'));

    const projectsPromise = companyId
      ? db.select().from(dmsProjects).where(eq(dmsProjects.companyId, companyId))
      : db.select().from(dmsProjects);

    const buyerDealsPromise = (role === 'buyer' && userId)
      ? db.select().from(dmsDeals).where(eq(dmsDeals.buyerId, userId))
      : null;

    const [teasers, projects, buyerDeals] = await Promise.all([
      teasersPromise,
      projectsPromise,
      buyerDealsPromise ?? Promise.resolve(null),
    ]);

    const opportunitiesCount = teasers.length;
    const projectIds = projects.map(p => p.id);

    // 3. Deals in scope
    let deals = buyerDeals;
    if (deals === null) {
      if (projectIds.length > 0) {
        deals = await db.select().from(dmsDeals).where(inArray(dmsDeals.projectId, projectIds));
      } else {
        deals = await db.select().from(dmsDeals);
      }
    }

    // Filter out trashed deals
    const activeDeals = deals.filter(d => d.status !== 'trashed');

    // 4. Exact NDA status counts from dms_deals
    const pendingNdaCount = activeDeals.filter(d => d.ndaStatus === 'pending').length;
    const completedNdaCount = activeDeals.filter(d => d.ndaStatus === 'signed').length;
    const activePipelinesCount = projects.length || activeDeals.length;

    return NextResponse.json({
      opportunitiesCount,
      activePipelinesCount,
      pendingNdaCount,
      completedNdaCount,
      deals: activeDeals,
      projects
    }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch overview metrics:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
