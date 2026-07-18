import { Test, TestingModule } from '@nestjs/testing';
import { SuricataController } from './suricata.controller';

describe('SuricataController', () => {
  let controller: SuricataController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SuricataController],
    }).compile();

    controller = module.get<SuricataController>(SuricataController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
