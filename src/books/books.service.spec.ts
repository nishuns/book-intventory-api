import { Test, TestingModule } from '@nestjs/testing';
import { BooksService } from './books.service';
import { NotFoundException } from '@nestjs/common';

describe('BooksService', () => {
  let service: BooksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BooksService],
    }).compile();

    service = module.get<BooksService>(BooksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a book', () => {
    const bookDto = {
      title: 'Test Book',
      author: 'Test Author',
      isbn: '1234567890',
      publishedYear: 2021,
    };
    const book = service.create(bookDto);
    expect(book).toEqual({
      id: 1,
      ...bookDto,
    });
    expect(service.findAll()).toHaveLength(1);
  });

  it('should find all books', () => {
    service.create({
      title: 'Book 1',
      author: 'Author 1',
      isbn: '1',
      publishedYear: 2001,
    });
    service.create({
      title: 'Book 2',
      author: 'Author 2',
      isbn: '2',
      publishedYear: 2002,
    });
    expect(service.findAll()).toHaveLength(2);
  });

  it('should find one book', () => {
    const book = service.create({
      title: 'Book 1',
      author: 'Author 1',
      isbn: '1',
      publishedYear: 2001,
    });
    expect(service.findOne(book.id)).toEqual(book);
  });

  it('should throw NotFoundException if book not found', () => {
    expect(() => service.findOne(999)).toThrow(NotFoundException);
  });

  it('should update a book', () => {
    const book = service.create({
      title: 'Book 1',
      author: 'Author 1',
      isbn: '1',
      publishedYear: 2001,
    });
    const updatedBook = service.update(book.id, { title: 'Updated Title' });
    expect(updatedBook.title).toEqual('Updated Title');
  });

  it('should remove a book', () => {
    const book = service.create({
      title: 'Book 1',
      author: 'Author 1',
      isbn: '1',
      publishedYear: 2001,
    });
    service.remove(book.id);
    expect(service.findAll()).toHaveLength(0);
  });
});
