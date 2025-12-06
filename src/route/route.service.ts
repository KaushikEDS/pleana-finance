import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Route, RouteDocument } from '../schemas/route.schema';
import { CreateRouteDto } from '../dto/create-route.dto';
import { UpdateRouteDto } from '../dto/update-route.dto';

@Injectable()
export class RouteService {
  constructor(
    @InjectModel(Route.name) private routeModel: Model<RouteDocument>,
  ) {}

  async create(createRouteDto: CreateRouteDto): Promise<Route> {
    const route = new this.routeModel(createRouteDto);
    return route.save();
  }

  async findAll(isActive?: boolean): Promise<Route[]> {
    const filter = isActive !== undefined ? { isActive } : {};
    return this.routeModel.find(filter).populate('stops.stopId').exec();
  }

  async findOne(id: string): Promise<Route> {
    const route = await this.routeModel
      .findById(id)
      .populate('stops.stopId')
      .exec();
    if (!route) {
      throw new NotFoundException(`Route with ID ${id} not found`);
    }
    return route;
  }

  async update(id: string, updateRouteDto: UpdateRouteDto): Promise<Route> {
    const route = await this.routeModel
      .findByIdAndUpdate(id, updateRouteDto, { new: true })
      .populate('stops.stopId')
      .exec();

    if (!route) {
      throw new NotFoundException(`Route with ID ${id} not found`);
    }

    return route;
  }

  async remove(id: string): Promise<void> {
    const result = await this.routeModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Route with ID ${id} not found`);
    }
  }

  async findByRouteCode(routeCode: string): Promise<Route | null> {
    return this.routeModel.findOne({ routeCode }).populate('stops.stopId').exec();
  }

  async searchByDestination(destination: string): Promise<Route[]> {
    return this.routeModel
      .find({
        $or: [
          { routeName: { $regex: destination, $options: 'i' } },
          { routeCode: { $regex: destination, $options: 'i' } },
        ],
        isActive: true,
      })
      .populate('stops.stopId')
      .exec();
  }
}
