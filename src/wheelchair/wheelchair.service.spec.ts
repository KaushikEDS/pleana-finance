import { Test, TestingModule } from '@nestjs/testing';
import { WheelchairService } from './wheelchair.service';

describe('WheelchairService', () => {
  let service: WheelchairService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WheelchairService],
    }).compile();

    service = module.get<WheelchairService>(WheelchairService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
