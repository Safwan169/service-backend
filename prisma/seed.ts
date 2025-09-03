import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      phone: '+1234567890',
      passwordHash: adminPassword,
      fullName: 'Admin User',
      role: UserRole.admin,
    },
  });

  // Create regular user
  const userPassword = await bcrypt.hash('user123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      phone: '+1234567891',
      passwordHash: userPassword,
      fullName: 'Regular User',
      role: UserRole.customer,
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log('👤 Admin user:', { email: admin.email, role: admin.role });
  console.log('👤 Regular user:', { email: user.email, role: user.role });
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
