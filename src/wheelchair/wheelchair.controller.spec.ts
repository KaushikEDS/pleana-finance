import { Test, TestingModule } from '@nestjs/testing';
import { WheelchairController } from './wheelchair.controller';

describe('WheelchairController', () => {
  let controller: WheelchairController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WheelchairController],
    }).compile();

    controller = module.get<WheelchairController>(WheelchairController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
