import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Bus, BusDocument } from '../schemas/bus.schema';
import { CreateBusDto } from '../dto/create-bus.dto';
import { UpdateBusDto } from '../dto/update-bus.dto';

@Injectable()
export class BusService {
  constructor(@InjectModel(Bus.name) private busModel: Model<BusDocument>) {}

  async create(createBusDto: CreateBusDto): Promise<Bus> {
    const existingBus = await this.busModel.findOne({
      busNumber: createBusDto.busNumber,
    });

    if (existingBus) {
      throw new ConflictException(
        `Bus with number ${createBusDto.busNumber} already exists`,
      );
    }

    const bus = new this.busModel(createBusDto);
    return bus.save();
  }

  async findAll(isActive?: boolean): Promise<Bus[]> {
    const filter = isActive !== undefined ? { isActive } : {};
    return this.busModel.find(filter).exec();
  }

  async findOne(id: string): Promise<Bus> {
    const bus = await this.busModel.findById(id).exec();
    if (!bus) {
      throw new NotFoundException(`Bus with ID ${id} not found`);
    }
    return bus;
  }

  async update(id: string, updateBusDto: UpdateBusDto): Promise<Bus> {
    const bus = await this.busModel
      .findByIdAndUpdate(id, updateBusDto, { new: true })
      .exec();

    if (!bus) {
      throw new NotFoundException(`Bus with ID ${id} not found`);
    }

    return bus;
  }

  async remove(id: string): Promise<void> {
    const result = await this.busModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Bus with ID ${id} not found`);
    }
  }

  async findByBusNumber(busNumber: string): Promise<Bus | null> {
    return this.busModel.findOne({ busNumber }).exec();
  }
}
