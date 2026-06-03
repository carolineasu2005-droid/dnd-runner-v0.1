import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create a sample campaign for development
  const campaign = await prisma.campaign.create({
    data: {
      name: '示例战役',
      description: '这是 V0.1 自动创建的示例战役，用于开发测试。',
    },
  });
  console.log(`Created campaign: ${campaign.name} (${campaign.id})`);

  // Create a sample session
  const session = await prisma.session.create({
    data: {
      campaign_id: campaign.id,
      title: 'Session 1: 序幕',
      session_index: 1,
      status: 'planned',
    },
  });
  console.log(`Created session: ${session.title} (${session.id})`);

  // Create a sample character
  const character = await prisma.character.create({
    data: {
      campaign_id: campaign.id,
      name: '示例角色',
      class_name: '战士',
      level: 1,
      race_or_species: '人类',
      stats: {
        create: {
          campaign_id: campaign.id,
          str_score: 15,
          dex_score: 14,
          con_score: 13,
          int_score: 10,
          wis_score: 12,
          cha_score: 8,
          str_mod: 2,
          dex_mod: 2,
          con_mod: 1,
          int_mod: 0,
          wis_mod: 1,
          cha_mod: -1,
          armor_class: 16,
          max_hp: 12,
          current_hp: 12,
        },
      },
    },
  });
  console.log(`Created character: ${character.name} (${character.id})`);

  // Create a sample NPC
  const npc = await prisma.npc.create({
    data: {
      campaign_id: campaign.id,
      name: '酒馆老板',
      npc_type: '商人',
      attitude: 'friendly',
    },
  });
  console.log(`Created NPC: ${npc.name} (${npc.id})`);

  // Create a sample location
  const location = await prisma.location.create({
    data: {
      campaign_id: campaign.id,
      name: '破晓酒馆',
      location_type: '建筑',
    },
  });
  console.log(`Created location: ${location.name} (${location.id})`);

  // Create a sample quest
  const quest = await prisma.quest.create({
    data: {
      campaign_id: campaign.id,
      title: '失踪的货物',
      quest_status: 'active',
      objective_text: '调查港口附近失踪货物的线索。',
    },
  });
  console.log(`Created quest: ${quest.title} (${quest.id})`);

  console.log('Seed completed.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
