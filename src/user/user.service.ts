import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findById(id: string) {
    return this.userModel.findById(id).populate('role').lean();
  }

  async createUser(data: Partial<User>) {
    return new this.userModel(data).save();
  }

  async findAll() {
    return this.userModel
      .find()
      .populate({
        path: 'role',
        populate: { path: 'permissions' }, // role.permissions كمان
      })
      .lean();
  }
}
