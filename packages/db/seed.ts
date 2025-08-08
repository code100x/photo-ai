import { PrismaClient, ModelTypeEnum, EthenecityEnum, EyeColorEnum, PlanType, TransactionStatus } from '@prisma/client';
import { faker } from '@faker-js/faker';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

const photoAiDataDir = path.join(path.dirname(import.meta.url).replace('file://', ''), '..' , '..' , '..' , 'photoai_data');
const imageFiles = fs.readdirSync(photoAiDataDir).filter(file => file.endsWith('.png'));

function getRandomImage() {
  const randomImageFile = faker.helpers.arrayElement(imageFiles);
  return `/photoai_data/${randomImageFile}`;
}

async function main() {
  console.log('Start seeding...');

  // Seed Users
  const users = await Promise.all(
    Array.from({ length: 10 }).map(() =>
      prisma.user.create({
        data: {
          clerkId: faker.string.uuid(),
          email: faker.internet.email(),
          name: faker.person.firstName(),
          profilePicture: getRandomImage(),
        },
      })
    )
  );

  // Seed Models
  const models = await Promise.all(
    users.map(user => 
      prisma.model.create({
        data: {
          name: faker.person.firstName(),
          type: faker.helpers.arrayElement(Object.values(ModelTypeEnum)),
          age: faker.number.int({ min: 18, max: 60 }),
          ethinicity: faker.helpers.arrayElement(Object.values(EthenecityEnum)),
          eyeColor: faker.helpers.arrayElement(Object.values(EyeColorEnum)),
          bald: faker.datatype.boolean(),
          userId: user.id,
          zipUrl: '/photoai_data/dummy_training_data.zip',
        },
      })
    )
  );

  // Seed Output Images
  await Promise.all(
    users.map((user) =>
      prisma.outputImages.createMany({
        data: Array.from({ length: 3 }).map(() => ({
          imageUrl: getRandomImage(),
          modelId: faker.helpers.arrayElement(models).id,
          userId: user.id,
          prompt: faker.lorem.sentence(),
        })),
      })
    )
  );

  // Seed Packs
  const packs = await Promise.all(
    Array.from({ length: 3 }).map(() =>
      prisma.packs.create({
        data: {
          name: faker.commerce.productName(),
          description: faker.lorem.sentence(),
          imageUrl1: getRandomImage(),
          imageUrl2: getRandomImage(),
        },
      })
    )
  );

  // Seed Pack Prompts
  await Promise.all(
    packs.map((pack) =>
      prisma.packPrompts.createMany({
        data: Array.from({ length: 5 }).map(() => ({
          prompt: faker.lorem.sentence(),
          packId: pack.id,
        })),
      })
    )
  );

    // Seed Subscriptions
    await Promise.all(
        users.map((user) =>
            prisma.subscription.create({
                data: {
                    userId: user.id,
                    plan: faker.helpers.arrayElement(Object.values(PlanType)),
                    paymentId: faker.string.uuid(),
                    orderId: faker.string.uuid(),
                },
            })
        )
    );

    // Seed User Credits
    await Promise.all(
        users.map((user) =>
            prisma.userCredit.create({
                data: {
                    userId: user.id,
                    amount: faker.number.int({ min: 0, max: 1000 }),
                },
            })
        )
    );

    // Seed Transactions
    await Promise.all(
        users.map((user) =>
            prisma.transaction.create({
                data: {
                    userId: user.id,
                    amount: faker.number.int({ min: 10, max: 500 }),
                    currency: 'USD',
                    paymentId: faker.string.uuid(),
                    orderId: faker.string.uuid(),
                    plan: faker.helpers.arrayElement(Object.values(PlanType)),
                    status: faker.helpers.arrayElement(Object.values(TransactionStatus)),
                },
            })
        )
    );


  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });