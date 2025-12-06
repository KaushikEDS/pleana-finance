import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Stop, StopDocument } from '../schemas/stop.schema';
import { CreateStopDto } from '../dto/create-stop.dto';
import { UpdateStopDto } from '../dto/update-stop.dto';

@Injectable()
export class StopService {
  constructor(@InjectModel(Stop.name) private stopModel: Model<StopDocument>) {}

  async create(createStopDto: CreateStopDto): Promise<Stop> {
    const stop = new this.stopModel(createStopDto);
    return stop.save();
  }

  async findAll(): Promise<Stop[]> {
    return this.stopModel.find().exec();
  }

  async findOne(id: string): Promise<Stop> {
    const stop = await this.stopModel.findById(id).exec();
    if (!stop) {
      throw new NotFoundException(`Stop with ID ${id} not found`);
    }
    return stop;
  }

  async update(id: string, updateStopDto: UpdateStopDto): Promise<Stop> {
    const stop = await this.stopModel
      .findByIdAndUpdate(id, updateStopDto, { new: true })
      .exec();

    if (!stop) {
      throw new NotFoundException(`Stop with ID ${id} not found`);
    }

    return stop;
  }

  async remove(id: string): Promise<void> {
    const result = await this.stopModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Stop with ID ${id} not found`);
    }
  }

  async findByIds(ids: string[]): Promise<Stop[]> {
    return this.stopModel.find({ _id: { $in: ids } }).exec();
  }
}
