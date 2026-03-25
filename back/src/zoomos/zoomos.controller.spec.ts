import { Test, TestingModule } from '@nestjs/testing';

import { ZoomosController } from './zoomos.controller';
import { ZoomosService } from './zoomos.service';

describe('ZoomosController', () => {
  let controller: ZoomosController;

  const mockZoomosService = {
    syncPricelist: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ZoomosController],
      providers: [{ provide: ZoomosService, useValue: mockZoomosService }],
    }).compile();

    controller = module.get<ZoomosController>(ZoomosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
