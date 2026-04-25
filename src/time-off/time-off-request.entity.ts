import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { RequestStatus } from '../common/enums/request-status.enum';

@Entity()
export class TimeOffRequest {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  employeeId!: string;

  @Column()
  locationId!: string;

  @Column('float')
  requestedDays!: number;

  @Column({
    type: 'text',
    default: RequestStatus.PENDING,
  })
  status!: RequestStatus;

  @Column({ nullable: true })
  managerComment?: string;

  @Column()
  createdAt!: Date;

  @Column({ nullable: true })
  updatedAt?: Date;
}