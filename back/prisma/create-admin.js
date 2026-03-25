const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
    const email = process.env.ADMIN_EMAIL || 'admin@technohaos.by';
    const password = process.env.ADMIN_PASSWORD || 'admin123';
    const name = 'Super Admin';

    console.log(`Creating admin user...`);
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const user = await prisma.user.upsert({
            where: { email },
            update: {
                role: 'ADMIN', // Ensure role is ADMIN if user exists
                password: hashedPassword // Update password just in case
            },
            create: {
                email,
                password: hashedPassword,
                name,
                role: 'ADMIN',
            },
        });
        console.log(`✅ Admin user created/updated successfully: ${user.email}`);
    } catch (e) {
        console.error('❌ Error creating admin user:', e);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
