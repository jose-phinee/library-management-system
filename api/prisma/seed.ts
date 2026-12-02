 import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

let n = 0;
const book = (title: string, author: string, publishedYear: number) => ({
  title,
  author,
  publishedYear,
  isbn: `978-1-00000-${String(++n).padStart(3, '0')}-0`,
  totalCopies: 3,
});

async function main() {
  // Delete in this order: bookings and borrow requests point at other tables
  await prisma.booking.deleteMany();
  await prisma.borrowRequest.deleteMany();
  await prisma.book.deleteMany();
  await prisma.genre.deleteMany();

  await prisma.genre.create({
    data: {
      name: 'Fantasy',
      books: {
        create: [
          book('The Hobbit', 'J.R.R. Tolkien', 1937),
          book('A Wizard of Earthsea', 'Ursula K. Le Guin', 1968),
          book('The Name of the Wind', 'Patrick Rothfuss', 2007),
          book('Mistborn', 'Brandon Sanderson', 2006),
        ],
      },
    },
  });

  await prisma.genre.create({
    data: {
      name: 'Science Fiction',
      books: {
        create: [
          book('Dune', 'Frank Herbert', 1965),
          book('Neuromancer', 'William Gibson', 1984),
          book('The Left Hand of Darkness', 'Ursula K. Le Guin', 1969),
          book('Foundation', 'Isaac Asimov', 1951),
        ],
      },
    },
  });

  await prisma.genre.create({
    data: {
      name: 'Mystery',
      books: {
        create: [
          book('Murder on the Orient Express', 'Agatha Christie', 1934),
          book('The Hound of the Baskervilles', 'Arthur Conan Doyle', 1902),
          book('Gone Girl', 'Gillian Flynn', 2012),
          book('The Big Sleep', 'Raymond Chandler', 1939),
        ],
      },
    },
  });

  await prisma.genre.create({
    data: {
      name: 'Non-Fiction',
      books: {
        create: [
          book('Sapiens', 'Yuval Noah Harari', 2011),
          book('Educated', 'Tara Westover', 2018),
          book('The Pragmatic Programmer', 'Andrew Hunt', 1999),
          book('Atomic Habits', 'James Clear', 2018),
        ],
      },
    },
  });

  const password = await bcrypt.hash(process.env.SEED_LIBRARIAN_PASSWORD ?? 'Librarian123!', 10);
  await prisma.user.upsert({
    where: { email: 'librarian@example.com' },
    update: {},
    create: { email: 'librarian@example.com', name: 'Lena Librarian', password, role: 'LIBRARIAN' },
  });

  for (const name of ['Study Room A', 'Study Room B', 'Group Discussion Room', 'Computer Lab']) {
    await prisma.space.upsert({
      where: { name },
      update: {},
      create: { name, capacity: 4 },
    });
  }

  console.log('Seeded 4 genres, 16 books, 1 librarian and 4 spaces');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());