import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';

import { S3Service } from '../files/s3.service';
import { PrismaService } from '../prisma/prisma.service';

import { ZoomosService } from './zoomos.service';

describe('ZoomosService', () => {
  let service: ZoomosService;

  const mockHttpService = { get: jest.fn() };
  const mockPrismaService = {
    product: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    category: { findUnique: jest.fn(), create: jest.fn() },
  };
  const mockConfigService = { get: jest.fn().mockReturnValue('mock-value') };
  const mockS3Service = { uploadFromBuffer: jest.fn(), uploadFile: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ZoomosService,
        { provide: HttpService, useValue: mockHttpService },
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: S3Service, useValue: mockS3Service },
      ],
    }).compile();

    service = module.get<ZoomosService>(ZoomosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
