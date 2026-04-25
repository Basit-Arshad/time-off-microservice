import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { TimeOffService } from './time-off.service';
import { CreateTimeOffRequestDto } from './dto/create-time-off-request.dto';

@Controller('time-off')
export class TimeOffController {
  constructor(private readonly timeOffService: TimeOffService) {}

  @Post()
  createRequest(@Body() dto: CreateTimeOffRequestDto) {
    return this.timeOffService.createRequest(dto);
  }

  @Get()
  findAll() {
    return this.timeOffService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.timeOffService.findOne(Number(id));
  }

  @Post(':id/approve')
  approve(@Param('id') id: string) {
    return this.timeOffService.approveRequest(Number(id));
  }

  @Post(':id/reject')
  reject(
    @Param('id') id: string,
    @Body() body: { managerComment?: string },
  ) {
    return this.timeOffService.rejectRequest(Number(id), body.managerComment);
  }
}