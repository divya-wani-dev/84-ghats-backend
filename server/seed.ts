import { db, schema } from './db';
import { ghatsData } from './ghats-data';
import { audioContentData } from './audio-data';

async function seed() {
  console.log('🌱 Starting database seed...');

  try {
    // Clear existing data
    console.log('Clearing existing data...');
    await db.delete(schema.audioContent);
    await db.delete(schema.feedback);
    await db.delete(schema.userProgress);
    await db.delete(schema.userSessions);
    await db.delete(schema.ghats);

    // Insert ghats
    console.log('Inserting ghats...');
    for (const ghat of ghatsData) {
      await db.insert(schema.ghats).values(ghat);
    }
    console.log(`✅ Inserted ${ghatsData.length} ghats`);

    // Insert audio content
    console.log('Inserting audio content...');
    for (const audio of audioContentData) {
      await db.insert(schema.audioContent).values(audio);
    }
    console.log(`✅ Inserted ${audioContentData.length} audio content entries`);

    console.log('🎉 Database seed completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run seed
seed();
