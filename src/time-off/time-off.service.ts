import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TimeOffRequest } from './time-off-request.entity';
import { CreateTimeOffRequestDto } from './dto/create-time-off-request.dto';
import { BalancesService } from '../balances/balances.service';
import { HcmService } from '../hcm/hcm.service';
import { RequestStatus } from '../common/enums/request-status.enum';

@Injectable()
export class TimeOffService {
  constructor(
    @InjectRepository(TimeOffRequest)
    private readonly requestRepository: Repository<TimeOffRequest>,
    private readonly balancesService: BalancesService,
    private readonly hcmService: HcmService,
  ) {}

  async createRequest(dto: CreateTimeOffRequestDto): Promise<TimeOffRequest> {
    const localBalance = await this.balancesService.getBalance(
      dto.employeeId,
      dto.locationId,
    );

    if (localBalance.availableDays < dto.requestedDays) {
      throw new BadRequestException('Insufficient local balance');
    }

    const hcmBalance = this.hcmService.getBalance(dto.employeeId, dto.locationId);

    if (hcmBalance < dto.requestedDays) {
      throw new BadRequestException('Insufficient HCM balance');
    }

    const request = this.requestRepository.create({
      employeeId: dto.employeeId,
      locationId: dto.locationId,
      requestedDays: dto.requestedDays,
      status: RequestStatus.PENDING,
      createdAt: new Date(),
    });

    return this.requestRepository.save(request);
  }

  async approveRequest(id: number): Promise<TimeOffRequest> {
    const request = await this.requestRepository.findOne({ where: { id } });

    if (!request) {
      throw new NotFoundException('Time-off request not found');
    }

    if (request.status !== RequestStatus.PENDING) {
      throw new BadRequestException('Only pending requests can be approved');
    }
const latestHcmBalance = this.hcmService.getBalance(
  request.employeeId,
  request.locationId,
);

if (latestHcmBalance < request.requestedDays) {
  throw new BadRequestException('HCM balance changed, cannot approve');
}
    const hcmUpdatedBalance = this.hcmService.deductBalance(
      request.employeeId,
      request.locationId,
      request.requestedDays,
    );

    await this.balancesService.upsertBalance(
      request.employeeId,
      request.locationId,
      hcmUpdatedBalance,
    );

    request.status = RequestStatus.APPROVED;
    request.updatedAt = new Date();

    return this.requestRepository.save(request);
  }

  async rejectRequest(id: number, managerComment?: string): Promise<TimeOffRequest> {
    const request = await this.requestRepository.findOne({ where: { id } });

    if (!request) {
      throw new NotFoundException('Time-off request not found');
    }

    if (request.status !== RequestStatus.PENDING) {
      throw new BadRequestException('Only pending requests can be rejected');
    }

    request.status = RequestStatus.REJECTED;
    request.managerComment = managerComment;
    request.updatedAt = new Date();

    return this.requestRepository.save(request);
  }

  async findAll(): Promise<TimeOffRequest[]> {
    return this.requestRepository.find();
  }

  async findOne(id: number): Promise<TimeOffRequest> {
    const request = await this.requestRepository.findOne({ where: { id } });

    if (!request) {
      throw new NotFoundException('Time-off request not found');
    }

    return request;
  }
}