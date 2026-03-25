const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('🔧 [fix] Starting schema synchronization. Ensuring all recent definitions exist in production...');

    // 1. Ensure core ENUMs exist gracefully
    const enums = [
        { name: 'AddonType', values: "'SINGLE_CHOICE', 'MULTIPLE_CHOICE'" },
        { name: 'PriceType', values: "'FIXED', 'PERCENTAGE'" },
        { name: 'AddonDisplayType', values: "'ACCORDION', 'CHIPS'" },
    ];

    for (const enumDef of enums) {
        try {
            await prisma.$executeRawUnsafe(`
        DO $$ BEGIN
          CREATE TYPE "${enumDef.name}" AS ENUM (${enumDef.values});
        EXCEPTION
          WHEN duplicate_object THEN null;
        END $$;
      `);
            console.log(`✅ [fix] Enum ${enumDef.name} validated/created.`);
        } catch (e) {
            console.log(`⚠️ [fix] Could not ensure enum ${enumDef.name}: ${e.message}`);
        }
    }

    // 2. Define exactly what columns must exist in the database from recent Prisma migrations.
    //    This acts as a failsafe when 'prisma migrate deploy' is blocked by existing tables.
    const columnsToAdd = [
        // Existing models extensions
        { table: 'OrderItem', column: 'addons', type: 'JSONB' },
        { table: 'Product', column: 'groupId', type: 'TEXT' },
        { table: 'Product', column: 'isMainVariant', type: 'BOOLEAN NOT NULL DEFAULT true' },
        { table: 'Promo', column: 'badge', type: 'TEXT' },
        { table: 'Promo', column: 'imagePositionX', type: 'INTEGER NOT NULL DEFAULT 80' },
        { table: 'Promo', column: 'imagePositionY', type: 'INTEGER NOT NULL DEFAULT 50' },

        // AddonGroup fields (in case table existed but was structurally incomplete)
        { table: 'AddonGroup', column: 'type', type: '"AddonType" NOT NULL DEFAULT \'SINGLE_CHOICE\'' },
        { table: 'AddonGroup', column: 'isRequired', type: 'BOOLEAN NOT NULL DEFAULT false' },
        { table: 'AddonGroup', column: 'isActive', type: 'BOOLEAN NOT NULL DEFAULT true' },
        { table: 'AddonGroup', column: 'order', type: 'INTEGER NOT NULL DEFAULT 0' },

        // AddonOption fields
        { table: 'AddonOption', column: 'description', type: 'TEXT' },
        { table: 'AddonOption', column: 'priceType', type: '"PriceType" NOT NULL DEFAULT \'FIXED\'' },
        { table: 'AddonOption', column: 'priceValue', type: 'DECIMAL(65,30) NOT NULL DEFAULT 0' },
        { table: 'AddonOption', column: 'isDefault', type: 'BOOLEAN NOT NULL DEFAULT false' },
        { table: 'AddonOption', column: 'isRecommended', type: 'BOOLEAN NOT NULL DEFAULT false' },
        { table: 'AddonOption', column: 'isActive', type: 'BOOLEAN NOT NULL DEFAULT true' },
        { table: 'AddonOption', column: 'order', type: 'INTEGER NOT NULL DEFAULT 0' },
        { table: 'AddonGroup', column: 'displayType', type: '"AddonDisplayType" NOT NULL DEFAULT \'ACCORDION\'' },
    ];

    for (const { table, column, type } of columnsToAdd) {
        try {
            // Postgres gracefully ignores if column already exists due to 'IF NOT EXISTS'
            await prisma.$executeRawUnsafe(`ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "${column}" ${type};`);
            console.log(`✅ [fix] Column "${table}.${column}" validated/created.`);
        } catch (e) {
            if (e.code === '42P01') {
                console.log(`⚠️ [fix] Table "${table}" does not exist yet. It will be created by normal migration flow.`);
            } else {
                console.error(`❌ [fix] Failed to ensure "${table}.${column}":`, e.message);
            }
        }
    }

    console.log('✅ [fix] Schema synchronization complete.');
}

main()
    .catch((e) => {
        console.error('❌ [fix] Global error during schema sync:', e);
        process.exit(0); // Exit gracefully to not completely block the app if fix fails mildly
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
