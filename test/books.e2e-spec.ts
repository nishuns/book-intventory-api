import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('BooksController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/books (POST) - success', () => {
    return request.default(app.getHttpServer())
      .post('/books')
      .send({
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        isbn: '9780743273565',
        publishedYear: 1925,
      })
      .expect(201)
      .then((response) => {
        expect(response.body).toEqual({
          id: expect.any(Number),
          title: 'The Great Gatsby',
          author: 'F. Scott Fitzgerald',
          isbn: '9780743273565',
          publishedYear: 1925,
        });
      });
  });

  it('/books (POST) - validation failure', () => {
    return request.default(app.getHttpServer())
      .post('/books')
      .send({
        title: '',
        author: 'Author',
        isbn: '123',
      })
      .expect(400);
  });

  it('/books (GET) - should exclude isbn', async () => {
    // First, ensure at least one book exists
    await request.default(app.getHttpServer())
      .post('/books')
      .send({
        title: 'Hidden ISBN Book',
        author: 'Secret Author',
        isbn: '978-3-16-148410-0',
        publishedYear: 2022,
      });

    return request.default(app.getHttpServer())
      .get('/books')
      .expect(200)
      .then((response) => {
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBeGreaterThan(0);
        response.body.forEach((book) => {
          expect(book).toHaveProperty('title');
          expect(book).toHaveProperty('author');
          expect(book).toHaveProperty('publishedYear');
          expect(book).not.toHaveProperty('isbn');
        });
      });
  });
});
