import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const total = await prisma.product.count({ where: { zoomosId: { not: null } } });
    const withDO = await prisma.product.count({
        where: {
            zoomosId: { not: null },
            image: { contains: 'digitaloceanspaces' }
        }
    });
    const withZoomos = await prisma.product.count({
        where: {
            zoomosId: { not: null },
            image: { contains: 'api.zoomos.by' }
        }
    });
    const empty = await prisma.product.count({
        where: {
            zoomosId: { not: null },
            image: ''
        }
    });

    console.log(`Total Synced Products: ${total}`);
    console.log(`With DigitalOcean Images (UPDATED): ${withDO}`);
    console.log(`With Old Zoomos Images: ${withZoomos}`);
    console.log(`With Empty Images: ${empty}`);
    console.log(`Progress: ${((withDO / total) * 100).toFixed(1)}%`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
