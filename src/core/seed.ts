import { DataSource } from 'typeorm';
import { faker } from '@faker-js/faker';
import { TeacherEntity } from './entity/teacher.entity';
import { GroupEntity } from './entity/group.entity';
import { StudentEntity } from './entity/student.entity';
import { Specification } from './entity/specification';
import { LessonEntity } from './entity/lesson.entity';
import { DocumentEntity } from './entity/document.entity';


const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: '1111',
  database: 'crm',
  entities: [
    TeacherEntity,
    GroupEntity,
    StudentEntity,
    Specification,
    LessonEntity,   // <-- SHU YERGA QO‘YISH SHART!
    DocumentEntity
  ],
  synchronize: false,
});


const SPECS = [
  { id: "64cfa78a-ab97-4c75-b803-c4a26947a983", name: "React Native" },
  { id: "0d081ee3-65b4-4f2f-af86-82006fc3ef72", name: "Flutter" },

  { id: "59279a86-e24b-4fc6-ac58-7de2a5af579a", name: "React" },
  { id: "13baea32-9ea9-469d-a213-1d41be652dc3", name: "Vue" },
  { id: "8dcb91d0-4206-4f9e-aea0-8936298e44e1", name: "Angular" },

  { id: "3e573e24-671c-4358-94f4-b215ef4a02f3", name: "Node.js" },
  { id: "fead1340-719c-472c-b806-e886952ee7bb", name: "Java" },
  { id: "c50819f9-1952-4429-83f3-2690e3c2c9d1", name: "Python" },
  { id: "66185f1e-a389-4429-ac8a-84e46a36bc0d", name: "Go" },
  { id: "20a29911-81f5-45b3-be1b-07a9b153e296", name: "C++" },
  { id: "e5ed1ee1-dbfc-49b9-9733-b1a13de34df9", name: "C#" },
  { id: "63ee3a5a-0988-454a-baf1-619b42ae9600", name: "PHP" },
  { id: "d44ecdb4-a4fc-4e0a-bab3-a23c471e8ba1", name: "Ruby" },

  { id: "bd2ce0a1-e235-4be9-aea0-25ce7dad017f", name: "Swift" },
  { id: "85b97451-e413-46e1-9760-876bc694f205", name: "Kotlin" },
  { id: "71cb38a4-0b80-40f3-8622-2c1748ecdb3e", name: "Objective-C" },

  { id: "30420e32-0694-4a8c-82c3-732973985a6e", name: "TypeScript" }
];

async function seed() {
  await AppDataSource.initialize();

  const teacherRepo = AppDataSource.getRepository(TeacherEntity);
  const groupRepo = AppDataSource.getRepository(GroupEntity);
  const studentRepo = AppDataSource.getRepository(StudentEntity);
  const specRepo = AppDataSource.getRepository(Specification);

  console.log("⏳ Seeding specifications...");
  const specEntities = await specRepo.save(SPECS);


  console.log("⏳ Creating teachers...");
  const teachers: TeacherEntity[] = [];

  for (let i = 0; i < 100; i++) {
    const t = teacherRepo.create({
      name: faker.person.fullName(),
      username: faker.internet.username().toLowerCase() + i,
      password: faker.internet.password(),
      avatarUrl: '',
      specifications: faker.helpers.arrayElements(specEntities, faker.number.int({ min: 1, max: 5 }))
    });
    teachers.push(t);
  }

  await teacherRepo.save(teachers);

  console.log("⏳ Creating groups...");
  const groups: GroupEntity[] = [];

  for (let i = 0; i < 100; i++) {
    const teacher = faker.helpers.arrayElement(teachers);

    const g = groupRepo.create({
      name: `Group-${i + 1}`,
      startTime: "09:00",
      endTime: "11:00",
      durationInMonths: faker.number.int({ min: 6, max: 12 }),
      teacherId: teacher.id
    });

    groups.push(g);
  }

  await groupRepo.save(groups);

  console.log("⏳ Creating students...");
  const students: StudentEntity[] = [];

  for (const group of groups) {
    const count = faker.number.int({ min: 10, max: 15 });

    for (let i = 0; i < count; i++) {
      const s = studentRepo.create({
        name: faker.person.fullName(),
        email: faker.internet.email().toLowerCase() + faker.number.int(9999),
        password: faker.internet.password(),
        groupId: group.id,
        avatarUrl: '',
      });

      students.push(s);
    }
  }

  await studentRepo.save(students);

  console.log("✅ Seeding completed!");

  process.exit(0);
}

seed().catch((err) => console.error(err));
